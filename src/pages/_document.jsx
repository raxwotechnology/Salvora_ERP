import { Html, Head, Main, NextScript } from "next/document";

const themeBootstrap = `
try {
  document.documentElement.classList.add(localStorage.getItem("theme") === "light" ? "light" : "dark");
} catch {
  document.documentElement.classList.add("dark");
}
`;

export default function Document() {
  return (
    <Html lang="en">
      <Head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
