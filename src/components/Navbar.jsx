"use client";
import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { ThemeToggler } from "./theme-toggler";
import { Button } from "./ui/button";
import Link from "next/link";
import { Slack } from "lucide-react";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);

    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      className={cn(
        "h-18 flex justify-between items-center px-6 md:px-10 lg:px-12 sticky top-5 z-50 sm:w-full md:w-3/4 bg-background/5 backdrop-blur-lg mx-auto rounded-2xl mt-2 transition-all duration-300 ease-in-out",
        scrolled ? "shadow-2xl border-1" : "shadow-none"
      )}
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="text-xl font-semibold tracking-wide"
      >
        <Link href="/" className="flex items-center gap-1 p-1 rounded-lg border-2 border-black font-bold dark:border-white text-xl ">
          SessiyaAI <Slack />
        </Link>
      </motion.div>

      <motion.div
        className="flex items-center gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <ThemeToggler />
        <Link href="/kirish">
          <Button variant="outline" className="cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-white/10 active:translate-y-0">Kirish</Button>
        </Link>
      </motion.div>
    </motion.header>
  );
};

export default Navbar;
