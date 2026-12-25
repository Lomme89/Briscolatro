const PLACES = import.meta.glob<string>('../assets/places/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** The painted room of a table theme, as a CSS background value. */
export function placeImage(themeId: string): string {
  const url = PLACES[`../assets/places/${themeId}.png`] ?? PLACES['../assets/places/theme_rustic_bar.png'];
  return `url(${url})`;
}
