# The guard that never speaks up

An anti-fraud system is right 98% of the time and lets almost every fraud through.

<!-- aviso -->

**Omar, online shop:** We hired an AI that watches our purchases. The report says it is right 98% of the time, and everyone was happy. Then the bank statement arrived: thousands of euros in purchases made with stolen cards. How can it be right so often and be so little use?

<!-- arreglo -->

It gives each purchase a suspicion score, and raises an alert if it goes over a bar. `elegir_liston` keeps the bar that is right most often. Since hardly any purchase is a fraud, almost never raising an alert already gets a great mark.

Change it to choose by what each mistake costs. `FRAUDE_CUESTA` and `REVISAR_CUESTA` are the euros for each kind.

<!-- explicacion -->

Only 40 out of every 2000 purchases were fraud. Anyone who always says "all good" is right 98% of the time, and is no use at all. With **imbalanced classes**, accuracy is misleading.

Comparing it with the dumbest possible rival gives it away. If a rule that does nothing gets the same mark, the mark does not measure what you care about.

After the fix the system is right less often, 81% of the time, and costs half as much. It makes more mistakes, but cheap ones: checking a purchase by hand costs €4, and letting a fraud through costs €200.

**In real life** this happens whenever what you are looking for is rare: an illness, a breakdown, an attack. Ask how many cases it catches and how many false alarms it raises, not just how often it is right.

<!-- /explicacion -->
