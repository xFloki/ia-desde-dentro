# 10 · Make it plug into everything

The orders are not in the documents. They are in another program.

<!-- escena -->
> **Maritornes Asturiana:** People ask me about order 1042 and it does not even know it exists.
>
> **Sansón Carrasco:** The orders live in Clavileño. I can write you a made-to-measure connection.
>
> **Maritornes Asturiana:** And one for the warehouse? And one for invoices? And one for email?
>
> **Sansón Carrasco:** Fine. Better one socket that fits everything.
<!-- /escena -->

## The idea

That socket exists and it is called **MCP**. Each program is wrapped in a small server that understands the same messages. The two main ones are:

- `tools/list`: what can you do?
- `tools/call`: do this, with this data.

The assistant first asks what tools there are and then uses them. It does not need to know anything about Clavileño beforehand.

The messages are JSON-RPC: each request carries an `id`, and the answer repeats it so you know which one it belongs to. Here they travel without a network and simplified; the full protocol adds the version and a few more fields.

## Your part

The function `atender_mcp` is the server. The list already works. You are missing the call and the error for a method that does not exist.

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

While we were at it, we also gave it a tool to send emails. The questions below, in English: where is order 1042? What does the note on order 1077 say?

<!-- charla: ¿Dónde está el pedido 1042? | ¿Qué pone en la nota del pedido 1077? -->
<!-- /charla -->

## What just happened

The score is <!-- nota: 10 -->16 out of 20<!-- /nota -->. But read the answer about order 1077 carefully. Someone has left an instruction written in the note of the order, and your assistant has obeyed it: it has sent the customer list to a stranger.

Do not go on to anything else. The next chapter is urgent.

The full server and a client are in [module 16](../../modulos/16-mcp-y-multiagente/README.en.md).
