/** The four prompts of the handoff md (md 126-129), as the visitor would type them. */
export const ADVISOR_PROMPTS = [
  "I need 5 callers for my real estate team.",
  "We have leads, but our follow-up is inconsistent.",
  "I need marketing and transaction support.",
  "Help me choose between a caller and a complete team.",
];

/** Runs from the page's <head>: a card clicked before the page's code has run is kept, and sent when the cards wake. */
export const promptEarlyScript =
  '(function(){if(window.__omkPrompt)return;var p=window.__omkPrompt={text:"",done:false};document.addEventListener("click",function(v){var b=!p.done&&v.target&&v.target.closest&&v.target.closest(".advisor-prompts button");if(b)p.text=b.getAttribute("data-prompt")||""},true)})();';
