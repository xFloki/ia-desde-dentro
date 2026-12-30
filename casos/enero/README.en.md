# The empty café

An AI forecast coffee sales well for months. One day it started overshooting, and it has not stopped.

<!-- aviso -->

**Bea, neighbourhood café:** The AI tells me how many coffees I will sell each day, and for months it was almost spot on. For a while now it has had me buying milk for an army. I have not touched anything. The machine is the same, and so is the program.

<!-- arreglo -->

To forecast a Tuesday, the AI averages every Tuesday in the notebook, including those from a year ago. Since the office across the street went remote, those old Tuesdays no longer look like today's.

Change `desde_que_dia` so that it only looks at recent days.

<!-- explicacion -->

The AI did not break: the world changed. It kept averaging a neighbourhood that no longer exists. This is called **data drift**, and it raises no error and turns on no warning light.

Looking at the error over time gives it away. An AI that has always failed has a different problem from one that started failing one Tuesday.

Forgetting has a price. With few days the average wobbles more, and with many it is slow to notice. That is why the error is monitored and the model retrained every so often.

**In real life** it happened on a grand scale in the spring of 2020. The pandemic suddenly changed what people bought, and [many systems in shops and banks stopped getting it right](https://www.technologyreview.com/2020/05/11/1001563/covid-pandemic-broken-ai-machine-learning-amazon-retail-fraud-humans-in-the-loop/) and had to be corrected by hand.

<!-- /explicacion -->
