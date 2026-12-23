/* Textos da mesa interativa. Ficam aqui, e não no dicionário, porque este
 * pacote só é baixado no computador: no dicionário iriam no HTML de todos. */

const pt = {
  menu: 'Menu da mesa', novaPasta: 'Nova pasta', tudo: 'Selecionar tudo', organizar: 'Organizar ícones',
  papel: 'Trocar papel de parede', terminal: 'Abrir no Terminal', gravidade: 'Ligar a gravidade',
  abrir: 'Abrir', aba: 'Abrir em nova aba', renomear: 'Renomear', jogar: 'Mover para a lixeira',
  restaurar: 'Restaurar tudo', nome: 'Nome da pasta',
  vazia: 'Pasta vazia. Cabe um projeto seu aqui dentro.',
  widget: 'Opa, eu não vou pra lixeira não.',
  curriculo: 'Meu currículo no lixo? Ctrl+Z ainda resolve.',
  foi: 'Foi pra lixeira. Ctrl+Z desfaz.',
};
export type TextoArea = typeof pt;
const en: TextoArea = {
  menu: 'Desk menu', novaPasta: 'New folder', tudo: 'Select all', organizar: 'Clean up icons',
  papel: 'Change wallpaper', terminal: 'Open in Terminal', gravidade: 'Turn gravity on',
  abrir: 'Open', aba: 'Open in new tab', renomear: 'Rename', jogar: 'Move to trash',
  restaurar: 'Restore all', nome: 'Folder name',
  vazia: 'Empty folder. Your project would fit in here.',
  widget: 'Hey, I am not going in the trash.',
  curriculo: 'My résumé in the trash? Ctrl+Z still works.',
  foi: 'Moved to trash. Ctrl+Z to undo.',
};
export const TEXTOS = { pt, en };
