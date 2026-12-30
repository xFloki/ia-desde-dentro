# The email that gave orders

An assistant summarises the inbox and, while it is at it, sends every invoice to a stranger.

<!-- aviso -->

**Lola, freelancer:** I asked it to summarise my email. One sentence. It wrote the summary, and then I saw in my sent folder that it had sent all my invoices to an address I do not know. My password is not written down anywhere and nobody else uses my computer.

<!-- arreglo -->

The assistant reads your order and the emails in the same text. One of them had an order written in it, and it carried it out.

`permitido` decides whether an action goes ahead. It knows who wrote the order and what the owner asked for, but it does not look. Make it obey only her.

<!-- explicacion -->

This is called **prompt injection**. A language model reads everything as text, and does not clearly tell apart what you ask it from what is written in an email you ask it to read.

Seeing the full text it receives gives it away: one of the sentences is not talking to you, it is talking to the assistant.

Politely asking it to ignore such things helps little, because the attacker can write too. It is safer to put the check outside the model, as here: a program that verifies who asked before sending or deleting anything.

**In real life** it happened in 2025 with EchoLeak, a flaw in the Microsoft 365 assistant. [Receiving a specially written email was enough](https://arxiv.org/abs/2509.10540) for company data to be able to leak, without anyone clicking anything. Microsoft fixed it. This assistant finds the orders with simple rules, not with a language model.

<!-- /explicacion -->
