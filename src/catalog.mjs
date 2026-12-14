// Nome, ilustração e formas alternativas de procurar o mesmo produto.
const groups = {
  Skincare: [
    ['Hidratante facial', 'jar', 'creme facial', 'creme para o rosto', 'hidratante'],
    ['Protetor solar', 'sun', 'filtro solar', 'protetor solar facial', 'fps'],
    ['Sabonete facial', 'pump', 'sabonete para o rosto'],
    ['Gel de limpeza facial', 'pump', 'gel de limpeza'],
    ['Espuma de limpeza facial', 'pump', 'mousse de limpeza'],
    ['Água micelar', 'bottle'],
    ['Demaquilante', 'bottle'],
    ['Óleo de limpeza', 'pump', 'cleansing oil'],
    ['Bálsamo de limpeza', 'jar', 'cleansing balm'],
    ['Tônico facial', 'bottle', 'tonico'],
    ['Sérum facial', 'dropper', 'serum'],
    ['Sérum de vitamina C', 'dropper', 'vitamina c'],
    ['Sérum de ácido hialurônico', 'dropper', 'acido hialuronico'],
    ['Sérum de niacinamida', 'dropper', 'niacinamida'],
    ['Sérum de retinol', 'dropper', 'retinol'],
    ['Óleo facial', 'dropper'],
    ['Creme para a área dos olhos', 'tube', 'creme para olhos'],
    ['Esfoliante facial', 'tube'],
    ['Máscara facial', 'jar', 'mascara de argila'],
    ['Água termal', 'spray'],
    ['Gel secativo para espinhas', 'tube', 'secativo'],
    ['Protetor labial', 'balm', 'hidratante labial', 'lip balm', 'manteiga de cacau'],
    ['Protetor solar com cor', 'sun', 'filtro solar com cor'],
  ],
  Maquiagem: [
    ['Base líquida', 'foundation', 'base'],
    ['Base em bastão', 'balm', 'base stick'],
    ['Corretivo', 'gloss'],
    ['Primer facial', 'tube', 'primer'],
    ['BB cream', 'tube'],
    ['Pó compacto', 'compact'],
    ['Pó solto', 'jar', 'po translucido', 'po banana'],
    ['Blush em pó', 'compact', 'blush'],
    ['Blush líquido', 'gloss'],
    ['Blush cremoso', 'balm', 'blush em bastao'],
    ['Iluminador', 'compact'],
    ['Contorno em bastão', 'balm', 'contorno'],
    ['Bronzer', 'compact', 'po bronzeador'],
    ['Máscara de cílios', 'mascara', 'rimel', 'mascara para cilios'],
    ['Delineador', 'pencil'],
    ['Lápis de olho', 'pencil', 'lapis para olhos'],
    ['Paleta de sombras', 'palette', 'paleta'],
    ['Sombra', 'compact'],
    ['Lápis de sobrancelha', 'pencil', 'lapis para sobrancelhas'],
    ['Gel para sobrancelhas', 'mascara', 'mascara de sobrancelhas'],
    ['Batom', 'lipstick'],
    ['Batom líquido', 'gloss'],
    ['Batom matte', 'lipstick'],
    ['Gloss labial', 'gloss', 'gloss', 'brilho labial'],
    ['Lip tint', 'gloss', 'tinta labial'],
    ['Lápis labial', 'pencil', 'lapis de boca', 'lapis de labios'],
    ['Óleo labial', 'gloss', 'lip oil'],
    ['Bruma fixadora', 'spray', 'fixador de maquiagem', 'bruma'],
    ['Esponja de maquiagem', 'sponge', 'esponjinha'],
    ['Pincel de maquiagem', 'brush', 'pincel'],
    ['Cílios postiços', 'lashes'],
  ],
  Cabelo: [
    ['Shampoo', 'bottle', 'xampu'],
    ['Condicionador', 'bottle'],
    ['Máscara de hidratação', 'jar', 'mascara capilar', 'mascara de cabelo', 'creme de hidratacao'],
    ['Máscara de nutrição', 'jar'],
    ['Máscara de reconstrução', 'jar'],
    ['Creme para pentear', 'pump', 'creme de pentear'],
    ['Leave-in', 'tube', 'leave in', 'leavein'],
    ['Protetor térmico', 'spray'],
    ['Óleo capilar', 'pump', 'oleo de cabelo', 'oleo para cabelo'],
    ['Reparador de pontas', 'pump'],
    ['Sérum capilar', 'dropper'],
    ['Tônico capilar', 'dropper'],
    ['Gel capilar', 'jar', 'gel de cabelo'],
    ['Gelatina capilar', 'jar', 'gelatina'],
    ['Ativador de cachos', 'pump'],
    ['Mousse capilar', 'spray', 'mousse para cabelo'],
    ['Spray fixador', 'spray', 'laque', 'fixador de cabelo'],
    ['Pomada modeladora', 'jar', 'pomada capilar'],
    ['Shampoo a seco', 'spray'],
    ['Shampoo anticaspa', 'bottle'],
    ['Matizador', 'bottle'],
    ['Tintura de cabelo', 'tube', 'coloracao', 'tinta de cabelo'],
    ['Acidificante capilar', 'tube', 'acidificante'],
  ],
  Corpo: [
    ['Hidratante corporal', 'pump', 'creme corporal', 'locao hidratante'],
    ['Óleo corporal', 'bottle', 'oleo de banho'],
    ['Sabonete líquido', 'pump'],
    ['Sabonete em barra', 'soap', 'sabonete'],
    ['Esfoliante corporal', 'jar'],
    ['Desodorante aerossol', 'spray', 'desodorante', 'antitranspirante'],
    ['Desodorante roll-on', 'roll', 'roll on'],
    ['Desodorante em creme', 'jar'],
    ['Protetor solar corporal', 'sun'],
    ['Bronzeador', 'bottle'],
    ['Loção pós-sol', 'tube', 'pos sol'],
    ['Creme para as mãos', 'tube', 'creme de maos'],
    ['Creme para os pés', 'tube', 'creme de pes'],
    ['Creme depilatório', 'tube'],
    ['Esmalte', 'polish'],
    ['Base para unhas', 'polish', 'base fortalecedora'],
    ['Removedor de esmalte', 'bottle', 'acetona'],
    ['Óleo para cutículas', 'dropper'],
  ],
  Perfume: [
    ['Perfume', 'perfume', 'parfum'],
    ['Body splash', 'spray', 'body mist', 'splash'],
    ['Água de colônia', 'perfume', 'colonia', 'deo colonia'],
    ['Eau de parfum', 'perfume', 'edp'],
    ['Eau de toilette', 'perfume', 'edt'],
  ],
}

export const categories = Object.keys(groups)

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim()
}

export const catalog = categories.flatMap(category =>
  groups[category].map(([name, art, ...aliases]) => ({
    name, category, art, terms: [name, ...aliases].map(normalize),
  }))
)

export function suggest(text) {
  const q = normalize(text)
  if (!q) return []
  const words = q.split(' ')
  function rank(term) {
    if (term === q) return 0
    if (term.startsWith(q)) return 1
    if (words.every(word => term.split(' ').some(part => part.startsWith(word)))) return 2
    return term.includes(q) ? 3 : 4
  }
  return catalog.map(product => ({ product, rank: Math.min(...product.terms.map(rank)) }))
    .filter(match => match.rank < 4)
    .sort((a, b) => a.rank - b.rank)
    .map(match => match.product)
}

// Nomes antigos podem conter marca e cor. Priorize o termo completo mais específico.
export function artwork(name) {
  const text = ' ' + normalize(name) + ' '
  let best = 0
  let art = 'generic'
  for (const product of catalog) {
    for (const term of product.terms) {
      if (term.length > best && text.includes(' ' + term + ' ')) {
        best = term.length
        art = product.art
      }
    }
  }
  return art
}
