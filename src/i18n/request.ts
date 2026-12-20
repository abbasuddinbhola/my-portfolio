
import * as rootParams from "next/root-params";
import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";

import { routing } from "./routing";

import en from "../../messages/en.json";
import bn from "../../messages/bn.json";
import ar from "../../messages/ar.json";

const messages = { en, bn, ar };

export default getRequestConfig(async ({ locale }) => {
  let currentLocale = locale;

  if (!currentLocale) {
    const paramValue = await rootParams.locale();

    if (hasLocale(routing.locales, paramValue)) {
      currentLocale = paramValue;
    } else {
      notFound();
    }
  }

  if (!hasLocale(routing.locales, currentLocale)) {
    notFound();
  }

  return {
    locale: currentLocale,
    messages: messages[currentLocale],
  };
});
