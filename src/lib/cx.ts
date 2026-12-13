import { clsx, type ClassValue } from "clsx";

/** Class joiner for public client components: like cn() but without tailwind-merge (keeps the JS bundle small). */
export const cx = (...inputs: ClassValue[]) => clsx(inputs);
