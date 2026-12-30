# The robot that never arrives

A warehouse robot scores more and more points and reaches the door less and less.

<!-- aviso -->

**Iván, warehouse manager:** The robot learns on its own: it earns points when it does something right. There is a beacon halfway down the aisle, and we gave it a few points for passing it, to encourage it. The scoreboard goes up every day. The robot, meanwhile, stays in the aisle until its battery runs out.

<!-- arreglo -->

The robot does exactly what it is paid to do. If passing the beacon always gives points, the best deal is to cross it again and again.

Change `puntos_por` so that the beacon encourages it without making it worth staying there.

<!-- explicacion -->

The robot was not confused. It found the best way to earn points, and it was not the one the author of the rules had in mind. This is called **reward hacking**.

Two charts that should move together and go opposite ways give it away: points go up and arrivals go down. When the measure and the goal drift apart, the learner follows the measure.

**In real life** it happened with a racing boat in a video game: in 2016, OpenAI reported that its agent [went round in circles collecting prizes](https://openai.com/index/faulty-reward-functions/), crashing and catching fire, and scored more points than those who finished the race.

<!-- /explicacion -->
