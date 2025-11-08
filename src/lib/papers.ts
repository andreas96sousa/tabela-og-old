export type Paper = {
  id: string;
  name: string;
  weight: string;
  width: number;
  height: number;
  priceFront: number;
  priceFrontBack: number;
};

export const papers: Paper[] = [
  {
    id: 'couche300',
    name: 'Couchê',
    weight: '300g',
    width: 32,
    height: 46,
    priceFront: 6.50,
    priceFrontBack: 9.00
  },
  {
    id: 'couche250',
    name: 'Couchê',
    weight: '250g',
    width: 32,
    height: 46,
    priceFront: 5.90,
    priceFrontBack: 8.50
  },
  {
    id: 'couche170',
    name: 'Couchê',
    weight: '170g',
    width: 32,
    height: 46,
    priceFront: 4.80,
    priceFrontBack: 7.40
  },
  {
    id: 'couche115',
    name: 'Couchê',
    weight: '115g',
    width: 32,
    height: 46,
    priceFront: 3.80,
    priceFrontBack: 6.40
  },
  {
    id: 'couche90',
    name: 'Couchê',
    weight: '90g',
    width: 32,
    height: 46,
    priceFront: 3.80,
    priceFrontBack: 6.40
  },
  {
    id: 'offset180',
    name: 'Offset',
    weight: '180g',
    width: 32,
    height: 46,
    priceFront: 5.50,
    priceFrontBack: 7.50
  },
  {
    id: 'offset120',
    name: 'Offset',
    weight: '120g',
    width: 32,
    height: 46,
    priceFront: 4.50,
    priceFrontBack: 6.50
  },
  {
    id: 'offset90',
    name: 'Offset',
    weight: '90g',
    width: 32,
    height: 46,
    priceFront: 3.50,
    priceFrontBack: 5.50
  },
  {
    id: 'markatto240',
    name: 'Markatto',
    weight: '240g',
    width: 32,
    height: 46,
    priceFront: 7.50,
    priceFrontBack: 9.50
  },
  {
    id: 'duodesign250',
    name: 'DuoDesign',
    weight: '250g',
    width: 32,
    height: 46,
    priceFront: 5.90,
    priceFrontBack: 8.50
  },
  {
    id: 'adesivo',
    name: 'Adesivo',
    weight: '170g',
    width: 32,
    height: 46,
    priceFront: 6.50,
    priceFrontBack: 9.00
  },
  {
    id: 'cartao-visita',
    name: 'Cartão de Visita Lam. (120und)',
    weight: '300g',
    width: 9,
    height: 5,
    priceFront: 61.00,
    priceFrontBack: 71.00
  }
];
