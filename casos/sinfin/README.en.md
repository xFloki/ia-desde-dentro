# The agent going round in circles

An agent had to book a train and a hotel. It has spent eight steps looking for the same train.

<!-- aviso -->

**Raúl, traveller:** I asked the agent to plan my trip to Santander. It has spent my whole budget looking for the 9:15 train. It finds it, looks for it again, finds it once more. Hotels, none.

<!-- arreglo -->

On each round, the agent reads its history, decides what to do and does it. `apuntar` writes in that history. It writes down what it has done and forgets what it was told.

Add the answer so that the agent knows it already has a train.

<!-- explicacion -->

An **agent** is a loop: read, decide, act, write down. If it does not write down the result, the next round starts with the same doubts and makes the same decision.

Reading its history through its eyes gives it away. Everything it knows is there, and exactly half was missing.

The limit on steps fixes nothing, but it stops the mistake from getting expensive. Every agent should have one.

**In real life** an agent can also go round in circles when the tool returns an error nobody shows it, or an answer it does not understand. This one decides with simple rules. With a language model in charge, the loop is the same.

<!-- /explicacion -->
