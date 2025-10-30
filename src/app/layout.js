import "./globals.css";
import { Poppins } from "next/font/google";
import Providers from "./redux/Providers";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"]
});

export const metadata = {
  title: "todo-app",
  description: "Create CRUD App with Redux Toolkit and RTK Query",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${poppins.className} antialiased`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
