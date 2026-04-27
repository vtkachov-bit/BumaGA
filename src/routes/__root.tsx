import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Акцепт Принт — Поліграфія у Дніпрі' },
      { name: 'description', content: 'Акцепт Принт — сучасна поліграфічна компанія у Дніпрі. Виготовлення візиток, флаєрів, буклетів, банерів, наклейок та широкоформатного друку. Швидко, якісно, з індивідуальним підходом.' },
      { name: 'keywords', content: 'поліграфія Дніпро, друкарня Дніпро, візитки, флаєри, буклети, банери, наклейки, широкоформатний друк, Акцепт Принт' },
      { name: 'og:title', content: 'Акцепт Принт — Поліграфія у Дніпрі' },
      { name: 'og:description', content: 'Сучасна поліграфічна компанія у Дніпрі. Якісний друк, швидке виконання, індивідуальний підхід.' },
      { name: 'og:type', content: 'website' },
      { name: 'language', content: 'uk' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
