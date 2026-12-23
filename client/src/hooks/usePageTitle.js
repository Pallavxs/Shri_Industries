import { useEffect } from 'react';

export default function usePageTitle(title, description) {
  useEffect(() => {
    if (title) {
      document.title = `${title} | Shri Industries`;
    }
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute('content', description);
      }
    }
  }, [title, description]);
}
