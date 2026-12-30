#!/usr/bin/env bash
# 5.3: publish with a rehearsal. Without an argument it ONLY rehearses (checks, changes nothing). "agora": publishes.
#   bash tools/publicar.sh          checks: the repository, nothing uncommitted and the same as GitHub, every commit with the noreply
#                                   address, no personal data in the tracked files, release/ in git and matching its manifest
#   bash tools/publicar.sh agora    the same, then (only then) makes the repository public, turns GitHub Pages on, waits for the site
#                                   and checks the files on the air. Only with David's word.
set -u
cd "$(dirname "$0")/.."
REPO=davidwstt/Uncharted-recomp
MAIL=davidwstt@users.noreply.github.com
falhou=0
ok() { echo "ok    $*"; }
erro() { echo "ERRO  $*"; falhou=1; }

url=$(git remote get-url origin 2>/dev/null)
[[ "$url" == *"$REPO"* ]] && ok "repositorio $REPO" || erro "o repositorio e outro: $url"
[ -z "$(git status --porcelain)" ] && ok "nada sem commit" || erro "ha mudanca sem commit (git status)"
git fetch -q origin && [ "$(git rev-parse HEAD)" = "$(git rev-parse '@{u}' 2>/dev/null)" ] && ok "igual ao GitHub" || erro "diferente do GitHub (falta push ou pull)"
outros=$(git log --format='%ae%n%ce' | sort -u | grep -v -x "$MAIL")
[ -z "$outros" ] && ok "todos os commits com $MAIL" || erro "commits com outro e-mail: $(echo $outros | tr '\n' ' ')"
pessoal=$(git grep -I -l -i -E '[a-z]:[\\/]+users[\\/]+[a-z0-9_]+|/home/[a-z0-9_]+|[a-z0-9_.]+@(gmail|hotmail|outlook|live|yahoo|icloud)\.[a-z]+|192\.168\.[0-9]+\.[0-9]+' -- . ':!tools/publicar.sh' ':!tools/release.mjs' ':!vendor' 2>/dev/null)
[ -z "$pessoal" ] && ok "nenhum dado pessoal nos arquivos do git" || erro "dado pessoal em: $pessoal"
jogo=$(git ls-files | grep -i -E '\.(pkg|psarc|pak|prx|dll)$|(^|/)eboot\.bin$|(^|/)boot-linked\.bin$')
[ -z "$jogo" ] && ok "nenhum arquivo do jogo no git" || erro "arquivo do jogo no git: $jogo"
[ -n "$(git ls-files release)" ] && ok "release/ esta no git ($(git ls-files release | wc -l) arquivos)" || erro "release/ nao esta no git (tire do .gitignore e de git add, com a versao aprovada)"
node test/check_release.mjs >/dev/null 2>&1 && ok "arquivos do git batem com o manifesto" || erro "o teste do git falhou: node test/check_release.mjs"

if [ "$falhou" = 1 ]; then echo; echo "ENSAIO: falhou. Nada foi publicado."; exit 1; fi
if [ "${1:-}" != "agora" ]; then echo; echo "ENSAIO: tudo certo. Para publicar (so com a palavra do David): bash tools/publicar.sh agora"; exit 0; fi

echo "PUBLICANDO..."
gh repo edit "$REPO" --visibility public --accept-visibility-change-consequences || exit 1
gh api -X POST "repos/$REPO/pages" -f "source[branch]=$(git rev-parse --abbrev-ref HEAD)" -f "source[path]=/" >/dev/null 2>&1 || true
site="https://davidwstt.github.io/Uncharted-recomp/"
for i in $(seq 1 60); do curl -sf -o /dev/null "${site}release/manifest.json" && break; sleep 10; done
node test/check_release.mjs "$site" && echo "PUBLICADO E CONFERIDO: $site" || { echo "o site no ar nao bate com o git"; exit 1; }
