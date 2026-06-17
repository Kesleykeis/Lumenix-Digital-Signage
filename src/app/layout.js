import "./globals.css";

export const metadata = {
  title: "Neuromark Display",
  description: "Sistema de controle de telas indoor",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "black",
          color: "white",
        }}
      >
        {children}
      </body>
    </html>
  );
}