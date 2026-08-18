-- MathQuiz seed data: categories, answer types, and a starter catalog.
-- Global catalog items have owner_id = null (readable by every authenticated user).

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
insert into categories (slug, name, parent_id) values
  ('math', 'Matematica', null),
  ('physics', 'Fisica', null);

insert into categories (slug, name, parent_id) values
  ('math-trig', 'Trigonometria', (select id from categories where slug = 'math')),
  ('math-analysis', 'Analisi', (select id from categories where slug = 'math')),
  ('math-constants', 'Costanti matematiche', (select id from categories where slug = 'math')),
  ('physics-mechanics', 'Meccanica', (select id from categories where slug = 'physics')),
  ('physics-constants', 'Costanti fisiche', (select id from categories where slug = 'physics')),
  ('physics-units', 'Unita derivate SI', (select id from categories where slug = 'physics'));

-- ---------------------------------------------------------------------------
-- answer types
-- ---------------------------------------------------------------------------
insert into answer_types (code, label, keypad_component) values
  ('numeric', 'Numerico', 'NumericKeypad'),
  ('numeric_digits', 'Sequenza di cifre', 'DigitsKeypad'),
  ('unit_composition', 'Composizione unita SI', 'UnitCompositionKeypad');

-- ---------------------------------------------------------------------------
-- numeric items — math
-- ---------------------------------------------------------------------------
insert into items (category_id, title, description, latex_body, answer_type, answer_config) values
  ((select id from categories where slug = 'math-trig'), 'Seno di 30 gradi', 'Valore notevole della trigonometria.',
   '\sin(30^\circ)', 'numeric',
   '{"correct_value": 0.5, "tolerance": 0.001, "precision_full_credit_tolerance": 0.001, "precision_zero_credit_tolerance": 0.05}'),

  ((select id from categories where slug = 'math-trig'), 'Coseno di 60 gradi', 'Valore notevole della trigonometria.',
   '\cos(60^\circ)', 'numeric',
   '{"correct_value": 0.5, "tolerance": 0.001, "precision_full_credit_tolerance": 0.001, "precision_zero_credit_tolerance": 0.05}'),

  ((select id from categories where slug = 'math-trig'), 'Tangente di 45 gradi', 'Valore notevole della trigonometria.',
   '\tan(45^\circ)', 'numeric',
   '{"correct_value": 1, "tolerance": 0.001, "precision_full_credit_tolerance": 0.001, "precision_zero_credit_tolerance": 0.05}'),

  ((select id from categories where slug = 'math-analysis'), 'Logaritmo naturale di e', 'Definizione del logaritmo naturale.',
   '\ln(e)', 'numeric',
   '{"correct_value": 1, "tolerance": 0.001, "precision_full_credit_tolerance": 0.001, "precision_zero_credit_tolerance": 0.05}'),

  ((select id from categories where slug = 'math-analysis'), 'Logaritmo in base 10 di 1000', 'Logaritmo decimale.',
   '\log_{10}(1000)', 'numeric',
   '{"correct_value": 3, "tolerance": 0.001, "precision_full_credit_tolerance": 0.001, "precision_zero_credit_tolerance": 0.1}'),

  ((select id from categories where slug = 'math-analysis'), 'Fattoriale di 6', 'Prodotto dei primi 6 numeri interi positivi.',
   '6!', 'numeric',
   '{"correct_value": 720, "tolerance": 0, "precision_full_credit_tolerance": 0, "precision_zero_credit_tolerance": 5}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale definito di x^2 tra 0 e 2', 'Area sotto la parabola tra 0 e 2.',
   '\int_0^2 x^2 \, dx', 'numeric',
   '{"correct_value": 2.6667, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'math-analysis'), 'Derivata di x^3 in x = 2', 'Derivata prima calcolata in un punto.',
   '\left.\frac{d}{dx} x^3 \right|_{x=2}', 'numeric',
   '{"correct_value": 12, "tolerance": 0, "precision_full_credit_tolerance": 0, "precision_zero_credit_tolerance": 2}');

-- ---------------------------------------------------------------------------
-- numeric items — physics
-- ---------------------------------------------------------------------------
insert into items (category_id, title, description, latex_body, answer_type, answer_config) values
  ((select id from categories where slug = 'physics-mechanics'), 'Accelerazione di gravita terrestre', 'Valore standard in m/s^2.',
   'g \; [m/s^2]', 'numeric',
   '{"correct_value": 9.81, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-constants'), 'Costante di gravitazione universale', 'Valore in unita di 10^-11 N m^2/kg^2.',
   'G \; [10^{-11} \, N \, m^2 / kg^2]', 'numeric',
   '{"correct_value": 6.674, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-constants'), 'Costante universale dei gas', 'Valore in J/(mol K).',
   'R \; [J / (mol \cdot K)]', 'numeric',
   '{"correct_value": 8.314, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-constants'), 'Numero di Avogadro', 'Valore in unita di 10^23 particelle per mole.',
   'N_A \; [10^{23} \, mol^{-1}]', 'numeric',
   '{"correct_value": 6.022, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-constants'), 'Costante di Boltzmann', 'Valore in unita di 10^-23 J/K.',
   'k_B \; [10^{-23} \, J/K]', 'numeric',
   '{"correct_value": 1.381, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-constants'), 'Carica elementare', 'Valore in unita di 10^-19 Coulomb.',
   'e \; [10^{-19} \, C]', 'numeric',
   '{"correct_value": 1.602, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-constants'), 'Massa dell elettrone', 'Valore in unita di 10^-31 kg.',
   'm_e \; [10^{-31} \, kg]', 'numeric',
   '{"correct_value": 9.109, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-constants'), 'Velocita della luce nel vuoto', 'Valore in unita di 10^8 m/s.',
   'c \; [10^{8} \, m/s]', 'numeric',
   '{"correct_value": 2.998, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}');

-- ---------------------------------------------------------------------------
-- numeric_digits items — memorized digit sequences
-- ---------------------------------------------------------------------------
insert into items (category_id, title, description, latex_body, answer_type, answer_config) values
  ((select id from categories where slug = 'math-constants'), 'Cifre di pi greco', 'Le prime cifre dopo il 3 iniziale, senza punto decimale.',
   '\pi', 'numeric_digits',
   '{"reference_value": "3141592653589793238462643383279502884197", "digit_length_min": 3, "digit_length_max": 15, "prompt_template": "Scrivi le prime {{digit_length}} cifre di pi greco (incluso il 3 iniziale)."}'),

  ((select id from categories where slug = 'math-constants'), 'Cifre del numero di Nepero', 'Le prime cifre della costante e, senza punto decimale.',
   'e', 'numeric_digits',
   '{"reference_value": "2718281828459045235360287471352662497757", "digit_length_min": 3, "digit_length_max": 15, "prompt_template": "Scrivi le prime {{digit_length}} cifre del numero di Nepero (incluso il 2 iniziale)."}'),

  ((select id from categories where slug = 'math-constants'), 'Cifre di radice di 2', 'Le prime cifre di sqrt(2), senza punto decimale.',
   '\sqrt{2}', 'numeric_digits',
   '{"reference_value": "1414213562373095048801688724209698078569", "digit_length_min": 3, "digit_length_max": 12, "prompt_template": "Scrivi le prime {{digit_length}} cifre di radice di 2 (incluso l 1 iniziale)."}'),

  ((select id from categories where slug = 'math-constants'), 'Cifre del rapporto aureo', 'Le prime cifre di phi, senza punto decimale.',
   '\varphi', 'numeric_digits',
   '{"reference_value": "1618033988749894848204586834365638117720", "digit_length_min": 3, "digit_length_max": 12, "prompt_template": "Scrivi le prime {{digit_length}} cifre del rapporto aureo (incluso l 1 iniziale)."}'),

  ((select id from categories where slug = 'math-constants'), 'Cifre di radice di 3', 'Le prime cifre di sqrt(3), senza punto decimale.',
   '\sqrt{3}', 'numeric_digits',
   '{"reference_value": "1732050807568877293527446341505872366942", "digit_length_min": 3, "digit_length_max": 10, "prompt_template": "Scrivi le prime {{digit_length}} cifre di radice di 3 (incluso l 1 iniziale)."}');

-- ---------------------------------------------------------------------------
-- unit_composition items — SI base unit decomposition
-- ---------------------------------------------------------------------------
insert into items (category_id, title, description, latex_body, answer_type, answer_config) values
  ((select id from categories where slug = 'physics-units'), 'Newton (forza)', 'Scomponi in unita SI fondamentali.',
   'N', 'unit_composition',
   '{"target_exponents": {"kg": 1, "m": 1, "s": -2}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}'),

  ((select id from categories where slug = 'physics-units'), 'Joule (energia)', 'Scomponi in unita SI fondamentali.',
   'J', 'unit_composition',
   '{"target_exponents": {"kg": 1, "m": 2, "s": -2}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}'),

  ((select id from categories where slug = 'physics-units'), 'Watt (potenza)', 'Scomponi in unita SI fondamentali.',
   'W', 'unit_composition',
   '{"target_exponents": {"kg": 1, "m": 2, "s": -3}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}'),

  ((select id from categories where slug = 'physics-units'), 'Pascal (pressione)', 'Scomponi in unita SI fondamentali.',
   'Pa', 'unit_composition',
   '{"target_exponents": {"kg": 1, "m": -1, "s": -2}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}'),

  ((select id from categories where slug = 'physics-units'), 'Coulomb (carica elettrica)', 'Scomponi in unita SI fondamentali.',
   'C', 'unit_composition',
   '{"target_exponents": {"A": 1, "s": 1}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}'),

  ((select id from categories where slug = 'physics-units'), 'Volt (differenza di potenziale)', 'Scomponi in unita SI fondamentali.',
   'V', 'unit_composition',
   '{"target_exponents": {"kg": 1, "m": 2, "s": -3, "A": -1}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}'),

  ((select id from categories where slug = 'physics-units'), 'Ohm (resistenza elettrica)', 'Scomponi in unita SI fondamentali.',
   '\Omega', 'unit_composition',
   '{"target_exponents": {"kg": 1, "m": 2, "s": -3, "A": -2}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}'),

  ((select id from categories where slug = 'physics-units'), 'Hertz (frequenza)', 'Scomponi in unita SI fondamentali.',
   'Hz', 'unit_composition',
   '{"target_exponents": {"s": -1}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}'),

  ((select id from categories where slug = 'physics-units'), 'Tesla (campo magnetico)', 'Scomponi in unita SI fondamentali.',
   'T', 'unit_composition',
   '{"target_exponents": {"kg": 1, "s": -2, "A": -1}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}'),

  ((select id from categories where slug = 'physics-units'), 'Farad (capacita elettrica)', 'Scomponi in unita SI fondamentali.',
   'F', 'unit_composition',
   '{"target_exponents": {"kg": -1, "m": -2, "s": 4, "A": 2}, "allowed_units": ["kg","m","s","A","K","mol","cd"]}');
