// Seleção editorial de marcas presentes no Brasil, sem ordem de popularidade.
export const brands = [
  'Natura', 'O Boticário', 'Eudora', 'Quem Disse, Berenice?', 'Vult',
  'Dailus', 'Ruby Rose', 'Bruna Tavares', 'Mari Maria Makeup', 'Boca Rosa',
  'Océane', 'Tracta', 'Max Love', 'Luisance', 'Franciny Ehlke',
  'Vizzela', 'Payot', 'Risqué', 'Colorama', 'Impala',
  'Granado', 'Phebo', 'Paixão', 'Monange', 'Davene',
  'O.U.i', 'Jequiti', 'Água de Cheiro', 'Simple Organic', 'Sallve',
  'Principia', 'Creamy', 'Adcos', 'Needs', 'Darrow',
  'Skala', 'Salon Line', 'Lola Cosmetics', 'Novex', 'Embelleze',
  'Haskell', 'Truss', 'Widi Care', 'Inoar', 'Yamasterol',
  'Amend', 'Bio Extratus', 'Forever Liss', 'Soul Power', 'Elseve',
  'Avon', 'Mary Kay', 'Maybelline', 'L’Oréal Paris', 'Garnier',
  'Nivea', 'Dove', 'Rexona', 'Seda', 'Lux',
  'Pantene', 'Head & Shoulders', 'TRESemmé', 'Wella', 'Kérastase',
  'Schwarzkopf', 'Redken', 'Moroccanoil', 'Olaplex', 'Johnson’s',
  'Neutrogena', 'CeraVe', 'Cetaphil', 'La Roche-Posay', 'Vichy',
  'Bioderma', 'Avène', 'Eucerin', 'ISDIN', 'Bioré',
  'M·A·C', 'Revlon', 'NYX', 'Clinique', 'The Ordinary',
  'Rare Beauty', 'Fenty Beauty', 'Huda Beauty', 'NARS', 'Sephora Collection',
  'Chanel', 'Dior', 'Lancôme', 'Carolina Herrera', 'Paco Rabanne',
  'Calvin Klein', 'Giorgio Armani', 'Yves Saint Laurent', 'Victoria’s Secret', 'Sol de Janeiro',
]

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')
}

const index = brands.map(name => ({ name, key: normalize(name) }))

export function suggestBrands(text) {
  const query = normalize(text)
  if (!query) return []
  return index.filter(({ key }) => key.includes(query))
    .sort((a, b) => a.key.indexOf(query) - b.key.indexOf(query)
      || a.name.localeCompare(b.name, 'pt-BR'))
}
