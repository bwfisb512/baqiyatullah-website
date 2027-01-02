import type { FormEvent } from "react";

// Ghalat khana apne naam aur ghalti ke sath screen ke beech mein: header ya neeche ki koi patti use na dhake.
export function showField(input: Element | null | undefined) {
  (input?.closest("[data-field], .field") ?? input)?.scrollIntoView({ block: "center", behavior: "instant" });
}

// Jin forms ki jaanch browser khud karta hai (required): <form onInvalidCapture={showFirstInvalid}>.
// Browser har ghalat khane par ye event bhejta hai; sirf pehle par jana hai.
export function showFirstInvalid(e: FormEvent<HTMLFormElement>) {
  if (e.target === e.currentTarget.querySelector(":is(input, select, textarea):invalid")) showField(e.target as Element);
}
