export const metadata = {
  title: "Relatório em Minutos",
  description: "De números soltos a relatório de cliente pronto, em segundos.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
