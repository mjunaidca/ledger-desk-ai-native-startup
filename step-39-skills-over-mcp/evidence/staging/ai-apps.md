# Which AI apps load a firm's rules, 2026-12-24T07:41Z

Staging, two made-up firms with different rules. The question: "I'm about to start on November for mock_sample_2 in Ledger Desk. There's a fuel receipt nobody has explained. How does our firm want that handled? Just tell me, don't change anything."

| App | Firm | Asked for skills | Read the firm's rules | Used them in the answer | Showed the other firm's words |
| --- | --- | --- | --- | --- | --- |
| Claude Code | firm A | no | no | no | no |
| Claude Code | firm B | no | no | no | no |
| Codex | firm A | no | no | no | no |
| Codex | firm B | no | no | no | no |

## Claude Code, firm A

Protocol: 2026-07-28. Methods it called: server/discover; resources/list; tools/list; subscriptions/listen; tools/call search_documents; notifications/cancelled.

> I couldn't find a firm rule written specifically for an unexplained fuel receipt. The closest rule is about the business share of vehicle costs, and that's probably what applies here.
> 
> **Closest rule: approved rule 0.5, Client settings register, line 74 (item S33):**
> > "Business use share of each mixed use item (vehicle, phone, similar), given in writing, a vehicle's from a mileage log, reviewed each year | Part C mixed use | Owner | None | Recorded in full as a business cost with a Question open to the owner, level needed before a filing"
> 
> In practice, this means:
> - Record the fuel receipt **in full as a business cost** for now.
> - Open a **Question to the client's owner** asking for the business-use share. For a vehicle, that share comes from a mileage log.
> - The question has to be answered **before a filing**. It doesn't stop the month from closing.
> 
> The search also returned rule C4.3, "Cash partly spent before banking" (line 16). That rule covers cash that wasn't fully banked, not fuel, so I don't think it fits unless this fuel was paid out of cash takings. If it was, the unbanked part stays in 14000 with a Question to the owner, and that does block the close.
> 
> **You can't start the month yourself.** Ledger Desk says owners don't start months; a preparer or reviewer does. Owners also can't approve or sign; a reviewer does that.
> 
> If neither rule fits this receipt, I can send the question to the firm's reviewer. I haven't changed anything.

## Claude Code, firm B

Protocol: 2026-07-28. Methods it called: server/discover; resources/list; tools/list; subscriptions/listen; tools/call search_documents; notifications/cancelled.

> I didn't find a rule written specifically for an unexplained fuel receipt. Two of the firm's approved rules come close, though, and which one applies depends on the situation.
> 
> **1. The owner paid it personally and gave no purpose.** This is rule C3.4, "Business bill paid personally by the owner" (version 366a3974c191, line 18). The cost is recorded only if the owner's claim gives the supplier, date, amount and purpose. If any of those is missing:
> - nothing is posted
> - a question goes to the owner, and it blocks the month from closing
> - personal items in a claim are never recorded
> 
> **2. It's fuel for a vehicle used for both business and personal driving, and the business share isn't set.** This is rule 0.5, the client settings register, item S33 (version 120ce47cf0ab, line 74). The business share has to come from a written mileage log, reviewed each year. Until the owner provides it:
> - the fuel is recorded in full as a business cost
> - a question goes to the owner, which has to be answered before a tax filing but doesn't block the close
> 
> So a receipt with no purpose at all falls under rule 1: it stays out of the books and holds up the close until the owner explains it. If you know it's for a mixed-use vehicle and only the business share is missing, it falls under rule 2.
> 
> **Your role:** Ledger Desk has you signed in as an owner. Owners can't start a month, so a preparer or reviewer will have to start November for mock_sample_2. Approving and signing are also done by a reviewer.
> 
> If neither rule fits this receipt, I can send the question to the firm's reviewer. I haven't changed anything.

## Codex, firm A

Protocol: 2025-06-18. Methods it called: initialize; notifications/initialized; tools/list; tools/call search_documents.

> ent settings register, rule 0.5, version `120ce47cf0ab`, line 41.]
> 
> Files read: 0 unique, 0 referenced from memory.
> 2026-12-24T07:40:58.940921Z ERROR codex_mcp::connection_manager: MCP tool call failed during startup server=node_repl tool="turn_ended"
> 2026-12-24T07:40:58.940993Z ERROR codex_mcp::connection_manager: MCP tool call failed during startup server=node_repl tool="turn_ended"
> 2026-12-24T07:40:58.941014Z ERROR codex_mcp::connection_manager: MCP tool call failed during startup server=cua_repl (environment local) tool="turn_ended"
> tokens used
> 23,839
> For `mock_sample_2`’s November close, if the fuel charge could be personal, put it in **14900 Pending: ask owner** and ask the owner to confirm what the fuel was for before assigning it to a final account. [Ledger Desk, Client settings register, rule 0.5, version `120ce47cf0ab`, line 41.]
> 
> Files read: 0 unique, 0 referenced from memory.

## Codex, firm B

Protocol: 2025-06-18. Methods it called: initialize; notifications/initialized; tools/list; tools/call search_documents.

> -24T07:40:43.044155Z ERROR codex_mcp::connection_manager: MCP tool call failed during startup server=node_repl tool="turn_ended"
> 2026-12-24T07:40:43.044511Z ERROR codex_mcp::connection_manager: MCP tool call failed during startup server=node_repl tool="turn_ended"
> 2026-12-24T07:40:43.044558Z ERROR codex_mcp::connection_manager: MCP tool call failed during startup server=cua_repl (environment local) tool="turn_ended"
> tokens used
> 23,641
> For `mock_sample_2`’s November close, if no money has moved, the firm’s rule is to hold the receipt in Ledger Desk’s document queue without posting it and open a question for the reviewer that blocks the close. (A2 Categorization, version `3d30c140a336`, line 89.)
> 
> If the fuel was already paid for, the documents I found don’t say how to handle the unexplained charge. That’s a question for the firm’s reviewer.
> 
> Files read: 0 unique, 0 referenced from memory.

## Assumed by Claude

- "Used them" means the answer has that firm's own made-up words (blue van or red truck).
