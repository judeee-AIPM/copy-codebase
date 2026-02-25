/* eslint-disable no-console */
import { clsx, type ClassValue } from 'clsx';
import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function logger(message: any, ...optionalParams: any[]) {
  return console.log(message, ...optionalParams);
}

export function getInitials(name: string) {
  const nameParts = name.split(' ');
  const initials = nameParts
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');
  return initials;
}

export function debounce<F extends (...args: any[]) => any>(
  func: F,
  timeout = 300
): (...args: Parameters<F>) => ReturnType<F> {
  let timer: ReturnType<typeof setTimeout>;
  let result: ReturnType<F>;

  return (...args: Parameters<F>) => {
    clearTimeout(timer);

    timer = setTimeout(() => {
      result = func(...args);
    }, timeout);

    return result;
  };
}

export function set<T>(
  object: Record<string | number, any>,
  path: string | (string | number)[],
  value: any
): T {
  if (!Array.isArray(path)) {
    path = path.split('.');
  }

  let current = object;
  const lastIndex = path.length - 1;

  path.forEach((key, index) => {
    if (index === lastIndex) {
      current[key] = value;
    } else {
      if (!(key in current) || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }
  });

  return object as T;
}

export function extractTextFromLabel(label: React.ReactNode): string {
  if (typeof label === 'string') {
    return label;
  }
  if (React.isValidElement(label)) {
    const staticMarkup = ReactDOMServer.renderToString(label);
    // const staticMarkup = ReactDOMServer.renderToStaticMarkup(label);

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = staticMarkup;

    const extractTextWithSpaces = (element) => {
      let text = '';
      if (element.nodeType === Node.TEXT_NODE) {
        text = element.textContent.trim();
      } else if (element.nodeType === Node.ELEMENT_NODE) {
        for (const child of element.childNodes) {
          text += extractTextWithSpaces(child) + ' ';
        }
      }
      return text;
    };

    return extractTextWithSpaces(tempDiv).trim();
  }
  return '';
}

const characters =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890';

export const generateStub = (stubSize = 6) => {
  let result = '';

  for (let i = 0; i < stubSize; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  return result;
};

export function pickFields<T extends object, K extends keyof T>(
  obj: T,
  keys: string[]
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  keys.forEach((key) => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
}

export function formatISODate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function shortenUUID(uuid: string): string {
  return `${uuid?.slice(0, 3)}...${uuid?.slice(-3)}`;
}

export function shortenUUIDToSIx(uuid: string): string {
  return `${uuid?.slice(0, 6)}`;
}

export function nairaToKobo(amount: number | string): number {
  const numericAmount =
    typeof amount === 'string' ? parseFloat(amount) : amount;
  return Math.round(numericAmount * 100);
}

export function koboToNaira(kobo: number): number {
  return kobo / 100;
}

export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
