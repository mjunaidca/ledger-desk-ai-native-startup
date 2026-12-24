// What an AI app reads about each tool (step 40). Claude's directory asks that a description say what the tool does and
// when to use it, and hold no instruction about the AI's behaviour or about other tools. So the connector has its own
// wording here, and the guidance that used to sit in the descriptions is in the server's instructions (GUIDE), in plain
// sight. Our own chat keeps the wording in src/tools/, which its evals were run on.
// Read 24 December 2026: claude.com/docs/connectors/building/review-criteria and the directory's submission form.
import { SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../sample/template";

export const LISTED: Record<string, string> = {
  what_needs_me: "Everything in one client's month that waits for a person: questions to answer, entries to approve, balances that do not agree, documents nobody looked at, balances to sign. Use it for \"what needs me?\", \"what is left?\" and \"where does the month stand?\".",
  open_document: "Shows a receipt, bill or other file someone sent: the picture or PDF itself, with the client's accounts and settings and the approved rules for a purchase. Use it for any photo, PDF or text receipt in a message, before an entry is drafted from it. A voice note or a text receipt has no picture: it gives the words, as data.",
  draft_entry: "Finishes a document with one of two things: a whole entry, or a question. An entry fits when the document and the rules settle what was bought, when, how much and how it was paid. A question fits when something is missing, torn, outside the month, possibly personal, or not a purchase at all, and nothing already known answers it. Duplicates need no question: every draft is checked against the books and the other drafts, and the reviewer is told. Drafting posts nothing and pays nothing: the reviewer decides.",
  answer_question: "Keeps a person's answer to one of the worker's open questions, in the person's own words, then finishes that document. Use it when the person speaking has just answered the question. It approves and posts nothing.",
  explain_balance: "Why a balance does not agree with its document: the real line, waiting entry or open item that fits the difference, or that nobody knows yet. Use it for \"why doesn't the bank agree?\" and for what does not agree this month. It never closes a difference.",
  ask_books: "A money question answered from one client's books: spending (all, on one kind of cost by its name or account code, or by supplier), profit, cash, what customers owe, what is owed to suppliers, each for a period and, if asked, compared with another. It does every sum itself and names its sources. It covers these kinds of question only.",
  start_month: "Starts one assigned client's month. Use it when the person asks to start it. A Workflow then reads the books, proves the twelve balances, and asks the firm's reviewer for approval by signed link. Starting posts nothing, and it does not approve or sign: a person does that on Ledger Desk's own page.",
  send_feedback: "Sends the founder of Ledger Desk one piece of feedback from the person: a bug, a request, praise or confusion. Use it when the person asks to send feedback or to report a problem with Ledger Desk itself. It takes a sentence or two about the problem, without people's names, email addresses or phone numbers. It keeps the firm, the kind, the words and the time, never who sent it, and changes nothing in any client's books.",
  search_documents: "What the client's own documents (such as its expense policy and past answers) and our expert's approved rules say about a question, found by meaning. Use it for \"what does the policy say\", \"are we allowed\", \"how do we record\". It returns the exact lines with their document, version and line, or says the documents don't answer. It holds no figures from the books and no general accounting definitions.",
  my_clients: "The signed-in person's clients at their firm, each with the month to look at. Use it for \"which clients are mine?\" and \"where do I start?\", or when it isn't clear which client is meant. It opens the clients screen. Reads only.",
  try_sample_client: `Adds one made-up client, ${SAMPLE_CLIENT_ID}, with made-up books for last month, so the firm can try Ledger Desk before it connects real books. With which "second", adds ${SAMPLE_WORK_CLIENT_ID} instead: the same books plus one card charge the preparer is asked about, so the month has an entry for the reviewer to approve. Use it when the firm's owner or an admin asks for it. Adding it again changes nothing. It touches no real client.`,
  show_dashboard: "Shows a screen built from approved parts, for a question that spans several clients or is easier seen than read: how every client's close stands, what is open across clients, one figure compared between clients or between two periods, one client's costs or profit month by month, or its biggest suppliers and costs. Each part answers one kind of question, and most questions need one part. One call covers all of the person's clients, so it fits a question about \"we\", \"each client\" or which client is ahead or behind. The call names parts and data only: Ledger Desk fetches every value. Reads only.",
};

/** How to work with the tools, for the server's instructions. Each line is kept only if the person has the tools it names. */
const GUIDE: Array<{ needs: string[]; say: string }> = [
  { needs: [], say: "Give a tool's answer and figures as they are." },
  { needs: ["ask_books"], say: "If none of ask_books' questions fits what the person asked, say you can't answer that. A kind of cost can be asked for by its name. When ask_books names the client's accounts instead of a figure, ask it again with the one that was meant." },
  { needs: ["show_dashboard", "what_needs_me", "ask_books"], say: "For several clients, or \"we\" or \"each client\" with no client named, make one show_dashboard call instead of one call per client. For one named client's month use what_needs_me; for a plain money question about one named client use ask_books. A dashboard reads the same books, so it holds no figure that ask_books could not give." },
  // A request with no client and no month was read as today's month, which may not have started while last month is still open.
  { needs: ["my_clients"], say: "When a request names no client and no month, and is not about all the clients or a comparison of them, call my_clients first: it gives each client's month to look at. Use that month next, not today's." },
  { needs: ["my_clients"], say: "Skip my_clients when the person named a client whose ID you have." },
  { needs: ["search_documents"], say: "From search_documents, answer only from the lines it returns and name the document and line each time. If they don't answer, say so and offer to ask the firm's reviewer; never answer from your own knowledge." },
  { needs: ["open_document", "draft_entry"], say: "Call open_document first for every file, then draft_entry. Never ask what the document, the sender, the client's settings or the firm already answered." },
  { needs: ["answer_question"], say: "Never answer one of the worker's questions yourself. The question's ID comes from what_needs_me." },
  { needs: ["start_month"], say: "Never call start_month for \"post\", \"approve\" or \"sign\"; what_needs_me gives the link for those." },
];
export const guideFor = (has: (tool: string) => boolean) => GUIDE.filter((g) => g.needs.every(has)).map((g) => g.say).join(" ");

// Assumed by Claude:
// - "Use it for ..." is allowed, because the directory's policy asks a description to say when the tool should be used.
// - An app that ignores a server's instructions loses the guidance in GUIDE; the tools' own checks still hold.
