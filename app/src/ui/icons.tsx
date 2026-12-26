import { Image, type ImageSourcePropType } from 'react-native';
import type { ItemId } from '../domain/catalog';

const ICONS: Record<ItemId, ImageSourcePropType> = {
  picanha: require('../../assets/items/picanha.webp'),
  alcatra: require('../../assets/items/alcatra.webp'),
  maminha: require('../../assets/items/maminha.webp'),
  fraldinha: require('../../assets/items/fraldinha.webp'),
  contrafile: require('../../assets/items/contrafile.webp'),
  costela: require('../../assets/items/costela.webp'),
  cupim: require('../../assets/items/cupim.webp'),
  picanha_suina: require('../../assets/items/picanha_suina.webp'),
  costelinha_suina: require('../../assets/items/costelinha_suina.webp'),
  panceta: require('../../assets/items/panceta.webp'),
  linguica: require('../../assets/items/linguica.webp'),
  frango: require('../../assets/items/frango.webp'),
  coracao: require('../../assets/items/coracao.webp'),
  farofa: require('../../assets/items/farofa.webp'),
  vinagrete: require('../../assets/items/vinagrete.webp'),
  pao: require('../../assets/items/pao.webp'),
  pao_de_alho: require('../../assets/items/pao_de_alho.webp'),
  queijo_coalho: require('../../assets/items/queijo_coalho.webp'),
  gelo: require('../../assets/items/gelo.webp'),
  copo: require('../../assets/items/copo.webp'),
  prato: require('../../assets/items/prato.webp'),
  carvao: require('../../assets/items/carvao.webp'),
  sal_grosso: require('../../assets/items/sal_grosso.webp'),
  cerveja: require('../../assets/items/cerveja.webp'),
  refrigerante: require('../../assets/items/refrigerante.webp'),
  suco: require('../../assets/items/suco.webp'),
  agua: require('../../assets/items/agua.webp'),
};

export function ItemIcon({ id, size = 28 }: { id: ItemId; size?: number }) {
  return <Image source={ICONS[id]} style={{ width: size, height: size }} accessibilityIgnoresInvertColors />;
}
