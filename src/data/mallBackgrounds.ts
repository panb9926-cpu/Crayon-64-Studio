export interface MallBackgroundScene {
  id: string;
  title: string;
  atmosphere: string;
  description: string;
  imageUrl: string;
  fallbackGradient: string;
}

export const MALL_BACKGROUNDS: MallBackgroundScene[] = [
  {
    id: 'grand-atrium',
    title: 'Grand Atrium',
    atmosphere: 'Daylight · Skylight',
    description:
      'Sunlit multi-level glass atrium with warm travertine floors, brass railings, and a central reflecting fountain.',
    imageUrl: '/assets/mall/mall_grand_atrium_1797804956823.jpg',
    fallbackGradient:
      'linear-gradient(135deg, #E8DCC8 0%, #C8B696 50%, #8A9A8B 100%)',
  },
  {
    id: 'retro-foodcourt',
    title: 'Retro Food Court',
    atmosphere: '1980s · Terrazzo',
    description:
      'Nostalgic food court with pastel terrazzo tile, hanging balcony ferns, skylight sunbeams, and cozy cafe tables.',
    imageUrl: '/assets/mall/mall_retro_foodcourt_1797804957867.jpg',
    fallbackGradient:
      'linear-gradient(135deg, #E6D2C0 0%, #B8C4B0 55%, #C99E86 100%)',
  },
  {
    id: 'evening-promenade',
    title: 'Evening Promenade',
    atmosphere: 'Golden Hour · Glass',
    description:
      'Arched glass promenade glowing with string lights, marble reflections, potted olive trees, and a sunset sky.',
    imageUrl: '/assets/mall/mall_evening_promenade_1797804958004.jpg',
    fallbackGradient:
      'linear-gradient(135deg, #3C3128 0%, #8B5E3C 55%, #D99B66 100%)',
  },
  {
    id: 'carousel-wing',
    title: 'Carousel Courtyard',
    atmosphere: 'Storybook · Vintage',
    description:
      'Two-tier mall courtyard centered on an ornate wooden carousel under a bright arched glass dome skylight.',
    imageUrl: '/assets/mall/mall_carousel_wing_1797804958761.jpg',
    fallbackGradient:
      'linear-gradient(135deg, #3A4B40 0%, #8C6D46 50%, #E0C9A2 100%)',
  },
  {
    id: 'garden-plaza',
    title: 'Garden Plaza',
    atmosphere: 'Botanical · Open Air',
    description:
      'Terraced indoor-outdoor courtyard with glass elevators, lush hanging gardens, cedar benches, and dappled light.',
    imageUrl: '/assets/mall/mall_garden_plaza_1797804959423.jpg',
    fallbackGradient:
      'linear-gradient(135deg, #4F6B4E 0%, #A3B18A 50%, #DAD7CD 100%)',
  },
  {
    id: 'holiday-atrium',
    title: 'Holiday Atrium',
    atmosphere: 'Twilight · Festive',
    description:
      'Winter mall dome decorated with evergreen garlands, warm twinkle lights, a towering tree, and a marble fountain.',
    imageUrl: '/assets/mall/mall_holiday_atrium_1797804960000.jpg',
    fallbackGradient:
      'linear-gradient(135deg, #1E3242 0%, #3E4A36 55%, #B88A44 100%)',
  },
];

export const MALL_BG_ID_STORAGE_KEY = 'crayon64_mall_bg_id_v1';
export const MALL_BG_BLUR_STORAGE_KEY = 'crayon64_mall_bg_blur_v1';
export const MALL_BG_DIM_STORAGE_KEY = 'crayon64_mall_bg_dim_v1';

export function getMallBackgroundById(
  id: string | null | undefined
): MallBackgroundScene | null {
  if (!id) return null;
  return MALL_BACKGROUNDS.find((scene) => scene.id === id) ?? null;
}
