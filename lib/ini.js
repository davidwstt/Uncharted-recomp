// tlou_nx.ini, the port's settings file on the card (the program reads this name, also in Uncharted)
// 29/12/2026 (0.2.0-alpha): the light mode on and the hiding of draws off, as in the card made for the first console test (PARA_O_SWITCH)
export const INI = 'resolution=540\nfps_cap=30\nframe_gen=0\nlight_mode=1\nesconde=0\nclock_mode=0\n';
const set = (text, key, value) => {
  const line = new RegExp(`^${key}=.*$`, 'm');
  return line.test(text) ? text.replace(line, `${key}=${value}`) : text + (text === '' || text.endsWith('\n') ? '' : '\n') + `${key}=${value}\n`;
};
// generator: it was added now, turn it on if it is off. language: 0 to 3 when chosen on the page, null to leave what is there
export function iniWith(text, generator, language) {
  if (generator && (!/^frame_gen=/m.test(text) || /^frame_gen=0\s*$/m.test(text))) text = set(text, 'frame_gen', 4);
  return language === null ? text : set(text, 'language', language);
}
