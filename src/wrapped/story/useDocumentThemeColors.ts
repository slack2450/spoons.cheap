import { useEffect } from 'react';

/**
 * Tints the browser chrome to match the active slide: `topHex` becomes the status-bar colour
 * (`<meta name="theme-color">`) and `bottomHex` the page background that shows through the iOS
 * bottom safe area. The previous values are restored when the story unmounts.
 */
export function useDocumentThemeColors(topHex: string, bottomHex: string) {
  useEffect(() => {
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    document.documentElement.style.backgroundColor = bottomHex;
    document.body.style.backgroundColor = bottomHex;

    let metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const createdMeta = !metaTheme;
    if (!metaTheme) {
      metaTheme = document.createElement('meta');
      metaTheme.name = 'theme-color';
      document.head.appendChild(metaTheme);
    }
    const prevContent = metaTheme.content;
    metaTheme.content = topHex;

    return () => {
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
      if (metaTheme) {
        if (createdMeta) metaTheme.remove();
        else metaTheme.content = prevContent;
      }
    };
  }, [bottomHex, topHex]);
}
