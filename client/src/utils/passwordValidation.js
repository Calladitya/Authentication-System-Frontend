import passwordRules from "../../../shared/password-rules.json";

const uppercase = new RegExp(passwordRules.uppercasePattern);
const lowercase = new RegExp(passwordRules.lowercasePattern);
const number = new RegExp(passwordRules.numberPattern);

export const passwordRequirements = [
  { id: "length", label: `At least ${passwordRules.minimumLength} characters`, test: (value) => value.length >= passwordRules.minimumLength },
  { id: "uppercase", label: "An uppercase letter", test: (value) => uppercase.test(value) },
  { id: "lowercase", label: "A lowercase letter", test: (value) => lowercase.test(value) },
  { id: "number", label: "A number", test: (value) => number.test(value) },
  { id: "special", label: `A special character (${passwordRules.specialCharacters})`, test: (value) => [...passwordRules.specialCharacters].some((character) => value.includes(character)) },
];

export function getPasswordAssessment(password = "") {
  const requirements = passwordRequirements.map((requirement) => ({ ...requirement, met: requirement.test(password) }));
  const score = requirements.filter((requirement) => requirement.met).length;
  const strength = score <= 1 ? "Weak" : score === 2 ? "Fair" : score < requirements.length ? "Good" : "Strong";
  return { requirements, score, strength, valid: score === requirements.length };
}
