import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title:"Chocó Aprende IA · Aprende con Benkos", description:"Explora la ciencia, cultura y naturaleza de nuestro Chocó.", icons:{icon:"/icon.png"} };
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="es"><body>{children}</body></html>}
