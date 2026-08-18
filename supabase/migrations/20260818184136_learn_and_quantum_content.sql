-- Phase 1 content expansion: `reference` answer type, quantum-physics category,
-- and ~28 new catalog items (trig identities, integrals, Stirling, Gaussian/Gamma
-- integrals, Basel problem, quantum constants). Applied as a migration (not
-- seed.sql, which already ran once against this project and has no natural
-- key to guard re-insertion).

insert into answer_types (code, label, keypad_component) values
  ('reference', 'Riferimento simbolico', 'ReferenceKeypad')
on conflict (code) do nothing;

insert into categories (slug, name, parent_id) values
  ('physics-quantum', 'Fisica quantistica', (select id from categories where slug = 'physics'))
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- reference items — trig identities, integral forms, Stirling, Gaussian/Gamma
-- ---------------------------------------------------------------------------
insert into items (category_id, title, description, latex_body, answer_type, answer_config) values
  ((select id from categories where slug = 'math-trig'), 'Duplicazione del seno', 'Formula di duplicazione.',
   '\sin(2a) = \,?', 'reference',
   '{"reference_latex": "2\\sin a \\cos a"}'),

  ((select id from categories where slug = 'math-trig'), 'Duplicazione del coseno (forma cos^2 - sin^2)', 'Formula di duplicazione.',
   '\cos(2a) = \,?', 'reference',
   '{"reference_latex": "\\cos^2 a - \\sin^2 a"}'),

  ((select id from categories where slug = 'math-trig'), 'Duplicazione del coseno (forma 1 - 2sin^2)', 'Formula di duplicazione.',
   '\cos(2a) = \,?', 'reference',
   '{"reference_latex": "1 - 2\\sin^2 a"}'),

  ((select id from categories where slug = 'math-trig'), 'Duplicazione del coseno (forma 2cos^2 - 1)', 'Formula di duplicazione.',
   '\cos(2a) = \,?', 'reference',
   '{"reference_latex": "2\\cos^2 a - 1"}'),

  ((select id from categories where slug = 'math-trig'), 'Seno della somma', 'Formula di addizione.',
   '\sin(a+b) = \,?', 'reference',
   '{"reference_latex": "\\sin a \\cos b + \\cos a \\sin b"}'),

  ((select id from categories where slug = 'math-trig'), 'Seno della differenza', 'Formula di addizione.',
   '\sin(a-b) = \,?', 'reference',
   '{"reference_latex": "\\sin a \\cos b - \\cos a \\sin b"}'),

  ((select id from categories where slug = 'math-trig'), 'Coseno della somma', 'Formula di addizione.',
   '\cos(a+b) = \,?', 'reference',
   '{"reference_latex": "\\cos a \\cos b - \\sin a \\sin b"}'),

  ((select id from categories where slug = 'math-trig'), 'Coseno della differenza', 'Formula di addizione.',
   '\cos(a-b) = \,?', 'reference',
   '{"reference_latex": "\\cos a \\cos b + \\sin a \\sin b"}'),

  ((select id from categories where slug = 'math-trig'), 'Prostaferesi — prodotto di seni', 'Formula di prostaferesi.',
   '\sin a \sin b = \,?', 'reference',
   '{"reference_latex": "\\tfrac{1}{2}[\\cos(a-b) - \\cos(a+b)]"}'),

  ((select id from categories where slug = 'math-trig'), 'Prostaferesi — prodotto di coseni', 'Formula di prostaferesi.',
   '\cos a \cos b = \,?', 'reference',
   '{"reference_latex": "\\tfrac{1}{2}[\\cos(a-b) + \\cos(a+b)]"}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale di coseno quadro', 'Integrale indefinito.',
   '\int \cos^2 x \, dx = \,?', 'reference',
   '{"reference_latex": "\\tfrac{x}{2} + \\tfrac{\\sin(2x)}{4} + C"}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale di seno quadro', 'Integrale indefinito.',
   '\int \sin^2 x \, dx = \,?', 'reference',
   '{"reference_latex": "\\tfrac{x}{2} - \\tfrac{\\sin(2x)}{4} + C"}'),

  ((select id from categories where slug = 'math-analysis'), 'Formula di Stirling', 'Approssimazione asintotica del fattoriale.',
   'n! \approx \,?', 'reference',
   '{"reference_latex": "\\sqrt{2\\pi n}\\left(\\dfrac{n}{e}\\right)^n"}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale gaussiano', 'Integrale improprio su tutto R.',
   '\int_{-\infty}^{\infty} e^{-ax^2}\,dx = \,?', 'reference',
   '{"reference_latex": "\\sqrt{\\dfrac{\\pi}{a}}"}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale gaussiano con x^2', 'Integrale improprio su tutto R.',
   '\int_{-\infty}^{\infty} x^2 e^{-ax^2}\,dx = \,?', 'reference',
   '{"reference_latex": "\\tfrac{1}{2}\\sqrt{\\dfrac{\\pi}{a^3}}"}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale gamma generale', 'Forma generale legata alla funzione Gamma.',
   '\int_0^{\infty} x^n e^{-\alpha x}\,dx = \,?', 'reference',
   '{"reference_latex": "\\dfrac{n!}{\\alpha^{n+1}}"}');

-- ---------------------------------------------------------------------------
-- numeric items — concrete integral/series instances
-- ---------------------------------------------------------------------------
insert into items (category_id, title, description, latex_body, answer_type, answer_config) values
  ((select id from categories where slug = 'math-analysis'), 'Integrale gaussiano dispari', 'Il risultato non dipende da a: funzione dispari su intervallo simmetrico.',
   '\int_{-\infty}^{\infty} x \, e^{-ax^2}\,dx', 'numeric',
   '{"correct_value": 0, "tolerance": 0.001, "precision_full_credit_tolerance": 0.001, "precision_zero_credit_tolerance": 0.1}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale definito di coseno quadro', 'Da 0 a pi greco.',
   '\int_0^{\pi} \cos^2 x \, dx', 'numeric',
   '{"correct_value": 1.5708, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale definito di seno quadro', 'Da 0 a pi greco.',
   '\int_0^{\pi} \sin^2 x \, dx', 'numeric',
   '{"correct_value": 1.5708, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale definito di coseno di 2x', 'Da 0 a pi greco/4.',
   '\int_0^{\pi/4} \cos(2x)\,dx', 'numeric',
   '{"correct_value": 0.5, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.2}'),

  ((select id from categories where slug = 'math-analysis'), 'Integrale definito di seno di 2x', 'Da 0 a pi greco/2.',
   '\int_0^{\pi/2} \sin(2x)\,dx', 'numeric',
   '{"correct_value": 1, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.2}'),

  ((select id from categories where slug = 'math-constants'), 'Serie di Basilea', 'Somma per n da 1 a infinito di 1/n^2.',
   '\sum_{n=1}^{\infty} \dfrac{1}{n^2}', 'numeric',
   '{"correct_value": 1.644934, "tolerance": 0.001, "precision_full_credit_tolerance": 0.001, "precision_zero_credit_tolerance": 0.1}');

-- ---------------------------------------------------------------------------
-- numeric items — quantum / advanced physics constants
-- ---------------------------------------------------------------------------
insert into items (category_id, title, description, latex_body, answer_type, answer_config) values
  ((select id from categories where slug = 'physics-quantum'), 'Costante di Planck', 'Valore in unita di 10^-34 J*s.',
   'h \; [10^{-34} \, J \cdot s]', 'numeric',
   '{"correct_value": 6.626, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-quantum'), 'Costante di Planck ridotta', 'Valore in unita di 10^-34 J*s.',
   '\hbar \; [10^{-34} \, J \cdot s]', 'numeric',
   '{"correct_value": 1.055, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-quantum'), 'Prodotto hc', 'Valore in eV*nm, utile per fotoni.',
   'hc \; [eV \cdot nm]', 'numeric',
   '{"correct_value": 1240, "tolerance": 2, "precision_full_credit_tolerance": 2, "precision_zero_credit_tolerance": 20}'),

  ((select id from categories where slug = 'physics-quantum'), 'Costante di Rydberg', 'Valore in unita di 10^7 m^-1.',
   'R_\infty \; [10^{7}\, m^{-1}]', 'numeric',
   '{"correct_value": 1.097, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}'),

  ((select id from categories where slug = 'physics-quantum'), 'Costante di struttura fine (inverso)', 'Valore di 1/alfa, adimensionale.',
   '1/\alpha', 'numeric',
   '{"correct_value": 137.036, "tolerance": 0.1, "precision_full_credit_tolerance": 0.1, "precision_zero_credit_tolerance": 3}'),

  ((select id from categories where slug = 'physics-quantum'), 'Magnetone di Bohr', 'Valore in unita di 10^-24 J/T.',
   '\mu_B \; [10^{-24}\, J/T]', 'numeric',
   '{"correct_value": 9.274, "tolerance": 0.01, "precision_full_credit_tolerance": 0.01, "precision_zero_credit_tolerance": 0.3}');
