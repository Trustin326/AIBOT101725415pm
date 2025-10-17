GITHUB-ONLY LIVE DEMO (NO SERVER, NO KEYS) — QUICK START
========================================================

This bundle lets your demos run *purely on GitHub Pages* using WebLLM (a model 
that runs in the browser via WebGPU). No keys or servers needed.

FILES
-----
- main.js   → Drop-in script that powers the demos.
- snippet.html → Example of the required <script> tags and demo markup.

STEPS
-----
1) In every page that has a demo, add the WebLLM runtime in <head>:
   <script src="https://unpkg.com/@mlc-ai/web-llm/dist/web-llm.min.js"></script>

2) Include the demo engine after your HTML (end of <body> is fine):
   <script src="main.js"></script>

3) Ensure your demo markup uses the same structure you’ve been using:
   - A root element with an id (e.g., id="demo-bizbot")
   - Buttons: .tab-chat, .tab-feature, .copy, .run
   - Textareas: .prompt, .chat
   - A <select class="sample"> with options for features
   - A <div class="output"> for responses
   - (Optional) <div class="notice"> shown after 3 runs

4) From your page JS, call initDemo once per bot, for example:
   <script>
     document.addEventListener('DOMContentLoaded', () => {
       initDemo('demo-bizbot', {
         slug: 'bizbot',
         welcome: "Hi, I'm BizBot!",
         example: "Give me 3 product ideas for $7.",
         prompts: { Plan: "Give me 3 ideas for busy moms", Funnel: "Outline a 3-step funnel" },
         samples: { Plan: "• Idea A\n• Idea B\n• Idea C", Funnel: "1) Landing\n2) Offer\n3) Email" }
       });
     });
   </script>

NOTES
-----
• This runs a small model (Qwen2-0.5B-Instruct) entirely in the browser.
• Performance depends on user hardware (WebGPU required in modern Chrome/Edge).
• If later you deploy a server function, just set:
    <script>window.DOLLHOUSE_DEMO_ENDPOINT="https://YOUR-NETLIFY-SITE.netlify.app/.netlify/functions/chat"</script>
  and the same main.js will automatically use your server instead.