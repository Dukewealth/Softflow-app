# Source of truth for daily check-in messages: EN text, FR, ES, deep-link target.
# Run: python3 scripts/notify/pool.py  -> writes src/notifyMessages.js and merges FR/ES into src/locales.
L = {}
def P(phase, slot, rows): L[(phase, slot)] = rows
P('period','morning',[
("Go gently today. Your body is doing real work.","Vas-y en douceur aujourd’hui. Ton corps fait un vrai travail.","Ve con calma hoy. Tu cuerpo está haciendo un gran trabajo.","relief"),
("A warm drink and a slow start are more than allowed.","Une boisson chaude et un réveil lent sont plus que permis.","Una bebida caliente y un comienzo lento están más que permitidos.","relief"),
("A glass of water first thing can ease a heavy morning.","Un verre d’eau au réveil peut alléger une matinée lourde.","Un vaso de agua al despertar puede aliviar una mañana pesada.","log"),
("If cramps visit, warmth on your belly can soften them.","Si les crampes arrivent, de la chaleur sur ton ventre peut les adoucir.","Si llegan los cólicos, calor sobre el vientre puede suavizarlos.","relief"),
("Iron-rich food like beans or greens can help you feel steadier.","Des aliments riches en fer, comme les légumineuses ou les légumes verts, peuvent t’aider à te sentir plus stable.","Alimentos ricos en hierro, como legumbres o verduras de hoja, pueden ayudarte a sentirte más estable.","learn"),
("Rest is productive today. Plan a lighter morning if you can.","Le repos est productif aujourd’hui. Prévois une matinée plus légère si tu peux.","Descansar es productivo hoy. Planea una mañana más ligera si puedes.","haven"),
("A few slow breaths before you get up can set a calmer tone.","Quelques respirations lentes avant de te lever peuvent donner un ton plus calme.","Unas respiraciones lentas antes de levantarte pueden marcar un tono más tranquilo.","haven"),
("Comfy clothes, water nearby, kindness on.","Vêtements confortables, eau à portée de main, douceur activée.","Ropa cómoda, agua cerca y mucha amabilidad.","relief"),
("Gentle stretching can loosen a tight lower back.","Des étirements doux peuvent détendre le bas du dos.","Estiramientos suaves pueden aflojar la zona lumbar tensa.","relief"),
("Your period is a vital sign. Noticing it is self-care.","Tes règles sont un signe vital. Les observer, c’est prendre soin de toi.","Tu periodo es un signo vital. Observarlo es cuidarte.","learn"),
("A warm breakfast can be grounding on heavier days.","Un petit-déjeuner chaud peut réconforter les jours plus lourds.","Un desayuno caliente puede reconfortarte en los días más pesados.","learn"),
("Let today be lighter. You don’t have to push through.","Que la journée soit plus légère. Tu n’as pas à forcer.","Que hoy sea más ligero. No tienes que forzarte.","haven"),
("Changing products regularly keeps you comfortable and safe.","Changer de protection régulièrement te garde à l’aise et en sécurité.","Cambiar de producto con regularidad te mantiene cómoda y segura.","learn"),
("A short note about your flow helps your predictions learn.","Une petite note sur ton flux aide tes prévisions à apprendre.","Una nota breve sobre tu flujo ayuda a que tus predicciones aprendan.","log"),
])
P('period','afternoon',[
("A sip of water and a stretch could feel nice right now.","Une gorgée d’eau et un étirement pourraient te faire du bien maintenant.","Un sorbo de agua y un estiramiento podrían sentarte bien ahora.","relief"),
("A warm pad and five slow breaths make a lovely pause.","Une bouillotte et cinq respirations lentes font une jolie pause.","Una compresa caliente y cinco respiraciones lentas son una pausa preciosa.","relief"),
("Halfway through the day. You’re doing well.","La moitié de la journée est passée. Tu t’en sors bien.","Ya pasó la mitad del día. Lo estás haciendo bien.","haven"),
("If you can, step outside for a little fresh air.","Si tu peux, sors prendre un peu l’air.","Si puedes, sal a tomar un poco de aire fresco.","relief"),
("A gentle snack with protein can steady your energy.","Une petite collation avec des protéines peut stabiliser ton énergie.","Un tentempié con proteína puede estabilizar tu energía.","learn"),
("Loosen your shoulders, unclench your jaw, breathe out.","Relâche tes épaules, desserre ta mâchoire, expire.","Relaja los hombros, suelta la mandíbula y exhala.","haven"),
("It’s okay to say no to one thing today.","C’est d’accord de dire non à une chose aujourd’hui.","Está bien decir que no a una cosa hoy.","haven"),
("A slow walk can ease cramps for some people.","Une marche lente peut soulager les crampes chez certaines personnes.","Caminar despacio alivia los cólicos a algunas personas.","relief"),
("Feeling low? Hormones shift on period days, and that’s normal.","Un coup de mou ? Les hormones bougent pendant les règles, c’est normal.","¿Te sientes baja? Las hormonas cambian durante el periodo, y es normal.","learn"),
("Ginger tea or something warm can be soothing.","Une tisane au gingembre ou quelque chose de chaud peut apaiser.","Un té de jengibre o algo caliente puede reconfortarte.","relief"),
("A short rest with your knees up may ease your back.","Un petit repos, genoux relevés, peut soulager ton dos.","Un descanso corto con las rodillas en alto puede aliviar tu espalda.","relief"),
("Check in with your body: thirsty, tired, sore?","Écoute ton corps : soif, fatigue, douleur ?","Escucha a tu cuerpo: ¿sed, cansancio, dolor?","log"),
("A little dark chocolate can be a kind treat.","Un peu de chocolat noir peut être une douce attention.","Un poco de chocolate negro puede ser un detalle amable.","learn"),
("Two minutes of calm breathing can reset the afternoon.","Deux minutes de respiration calme peuvent relancer l’après-midi.","Dos minutos de respiración tranquila pueden renovar la tarde.","haven"),
])
P('period','evening',[
("Time to wind down. Something warm and an early night?","C’est l’heure de ralentir. Quelque chose de chaud et une nuit tôt ?","Hora de bajar el ritmo. ¿Algo caliente y acostarte temprano?","haven"),
("You made it through today. That’s enough.","Tu as traversé cette journée. C’est déjà beaucoup.","Superaste el día de hoy. Con eso basta.","haven"),
("A cosy blanket and a calm playlist are calling.","Une couverture douce et une playlist calme t’attendent.","Una manta suave y una lista de música tranquila te esperan.","haven"),
("Lights low, screens down, rest well tonight.","Lumière douce, écrans de côté, repose-toi bien ce soir.","Luz tenue, pantallas fuera, descansa bien esta noche.","haven"),
("Thank your body for today, and let it rest.","Remercie ton corps pour aujourd’hui, et laisse-le se reposer.","Agradécele a tu cuerpo por hoy y déjalo descansar.","haven"),
("A warm shower and a gentle stretch before bed may help.","Une douche chaude et un étirement doux avant de dormir peuvent aider.","Una ducha caliente y un estiramiento suave antes de dormir pueden ayudar.","relief"),
("Sleeping on your side with a pillow between your knees can feel easier.","Dormir sur le côté avec un coussin entre les genoux peut être plus confortable.","Dormir de lado con una almohada entre las rodillas puede ser más cómodo.","relief"),
("A glass of water before bed helps you wake up fresher.","Un verre d’eau avant de dormir t’aide à te réveiller plus fraîche.","Un vaso de agua antes de dormir te ayuda a despertar más fresca.","log"),
("If a heavy flow worries you, it’s always okay to ask a doctor.","Si un flux abondant t’inquiète, tu peux toujours en parler à un médecin.","Si un flujo abundante te preocupa, siempre está bien consultar a un médico.","learn"),
("Write one kind thing about today in your notes.","Écris une chose douce sur ta journée dans tes notes.","Escribe una cosa amable sobre hoy en tus notas.","log"),
("A heat pack for ten minutes can loosen the day’s tension.","Dix minutes de chaleur peuvent dénouer les tensions de la journée.","Diez minutos de calor pueden soltar la tensión del día.","relief"),
("A calming story can help you drift off.","Une histoire apaisante peut t’aider à t’endormir.","Una historia tranquila puede ayudarte a dormir.","grow"),
("Tomorrow is a fresh, gentle start.","Demain est un nouveau départ, tout en douceur.","Mañana es un comienzo nuevo y suave.","haven"),
("Slow belly breaths can quiet a crampy evening.","Des respirations lentes dans le ventre peuvent apaiser une soirée à crampes.","Respirar despacio con el vientre puede calmar una noche con cólicos.","relief"),
])
P('follicular','morning',[
("Fresh energy is often rising this week.","Une énergie nouvelle monte souvent cette semaine.","Esta semana suele subir una energía nueva.","cycle"),
("A lovely time to start something new.","Un joli moment pour commencer quelque chose de nouveau.","Un momento precioso para empezar algo nuevo.","cycle"),
("Start with a glass of water and a bit of daylight.","Commence par un verre d’eau et un peu de lumière du jour.","Empieza con un vaso de agua y un poco de luz del día.","log"),
("Your inner spring is here. Plan something you love.","Ton printemps intérieur est là. Prévois quelque chose que tu aimes.","Tu primavera interior está aquí. Planea algo que te guste.","cycle"),
("Energy rising? A brisk walk or a dance could feel great.","L’énergie remonte ? Une marche rapide ou une danse pourrait faire du bien.","¿Sube la energía? Una caminata rápida o un baile pueden sentar genial.","learn"),
("Colourful fruit and vegetables fuel this phase well.","Des fruits et légumes colorés nourrissent bien cette phase.","Frutas y verduras de colores nutren bien esta fase.","learn"),
("Ideas may flow easily now. Jot one down.","Les idées viennent peut-être facilement. Notes-en une.","Las ideas pueden fluir fácilmente ahora. Anota una.","log"),
("Your body is preparing to release an egg. Curious how?","Ton corps se prépare à libérer un ovule. Curieuse de savoir comment ?","Tu cuerpo se prepara para liberar un óvulo. ¿Curiosidad por saber cómo?","learn"),
("A good week to try a new class, recipe or route.","Une bonne semaine pour essayer un cours, une recette ou un trajet nouveau.","Una buena semana para probar una clase, receta o ruta nueva.","cycle"),
("Stretch for two minutes and notice how your body feels.","Étire-toi deux minutes et observe comment ton corps se sent.","Estírate dos minutos y nota cómo se siente tu cuerpo.","haven"),
("Good sleep keeps this energy going. A steady bedtime helps.","Un bon sommeil entretient cette énergie. Une heure de coucher régulière aide.","Dormir bien mantiene esta energía. Acostarte a la misma hora ayuda.","haven"),
("Learning something new may feel easier this week.","Apprendre quelque chose de nouveau peut sembler plus facile cette semaine.","Aprender algo nuevo puede resultar más fácil esta semana.","grow"),
("Say yes to something that excites you this week.","Dis oui à quelque chose qui t’enthousiasme cette semaine.","Di que sí a algo que te ilusione esta semana.","cycle"),
("Little plans, big possibilities. Enjoy the lift.","Petits projets, grandes possibilités. Profite de cet élan.","Pequeños planes, grandes posibilidades. Disfruta el impulso.","cycle"),
])
P('follicular','afternoon',[
("A quick water break keeps the afternoon bright.","Une petite pause eau garde l’après-midi lumineux.","Una pausa rápida para beber agua mantiene la tarde luminosa.","log"),
("Moving your body today might feel especially good.","Bouger aujourd’hui pourrait te faire particulièrement du bien.","Mover el cuerpo hoy puede sentarte especialmente bien.","learn"),
("A few deep breaths between tasks can keep you centred.","Quelques respirations profondes entre deux tâches peuvent te recentrer.","Unas respiraciones profundas entre tareas pueden centrarte.","haven"),
("A snack with some protein helps steady afternoon energy.","Une collation avec un peu de protéines stabilise l’énergie de l’après-midi.","Un tentempié con algo de proteína estabiliza la energía de la tarde.","learn"),
("Step outside for a few minutes of daylight.","Sors quelques minutes à la lumière du jour.","Sal unos minutos a la luz del día.","haven"),
("Curious and lighter? Follow that feeling.","Curieuse et plus légère ? Suis cette sensation.","¿Curiosa y más ligera? Sigue esa sensación.","cycle"),
("A great time for a chapter of something inspiring.","Un bon moment pour un chapitre de quelque chose d’inspirant.","Un gran momento para un capítulo de algo inspirador.","grow"),
("Your skin and mood may feel brighter this week.","Ta peau et ton humeur peuvent sembler plus lumineuses cette semaine.","Tu piel y tu ánimo pueden sentirse más luminosos esta semana.","cycle"),
("Stand up, roll your shoulders and stretch your back.","Lève-toi, fais rouler tes épaules et étire ton dos.","Ponte de pie, gira los hombros y estira la espalda.","relief"),
("If a big task is waiting, now may be a good moment.","Si une grosse tâche t’attend, c’est peut-être le bon moment.","Si te espera una tarea grande, quizá sea buen momento.","cycle"),
("Notice your energy today. It helps you learn your rhythm.","Observe ton énergie aujourd’hui. Ça t’aide à connaître ton rythme.","Observa tu energía hoy. Te ayuda a conocer tu ritmo.","log"),
("A kind pause in a busy day counts.","Une pause douce dans une journée chargée, ça compte.","Una pausa amable en un día ajetreado cuenta.","haven"),
("How does your body feel compared with last week?","Comment se sent ton corps par rapport à la semaine dernière ?","¿Cómo se siente tu cuerpo comparado con la semana pasada?","log"),
("Small habits now add up across your cycle.","Les petites habitudes d’aujourd’hui comptent sur tout ton cycle.","Los pequeños hábitos de ahora suman a lo largo de tu ciclo.","learn"),
])
P('follicular','evening',[
("Wind down with something calm. You’ve earned it.","Ralentis avec quelque chose de calme. Tu l’as bien mérité.","Baja el ritmo con algo tranquilo. Te lo has ganado.","haven"),
("A screen-free half hour before bed can deepen sleep.","Une demi-heure sans écran avant de dormir peut approfondir le sommeil.","Media hora sin pantallas antes de dormir puede hacer el sueño más profundo.","haven"),
("A warm, balanced dinner helps tomorrow’s energy.","Un dîner chaud et équilibré soutient l’énergie de demain.","Una cena caliente y equilibrada ayuda a la energía de mañana.","learn"),
("Read a few pages before sleep.","Lis quelques pages avant de dormir.","Lee unas páginas antes de dormir.","grow"),
("Note one good thing from today.","Note une bonne chose de ta journée.","Anota una cosa buena de hoy.","log"),
("Gentle stretches before bed keep your body happy.","Des étirements doux avant le coucher font du bien à ton corps.","Estiramientos suaves antes de dormir mantienen feliz a tu cuerpo.","relief"),
("A little water before bed, then rest well.","Un peu d’eau avant de dormir, puis repose-toi bien.","Un poco de agua antes de dormir y luego descansa bien.","haven"),
("Tomorrow’s plans can wait. Tonight is for rest.","Les projets de demain peuvent attendre. Ce soir, c’est repos.","Los planes de mañana pueden esperar. Esta noche es para descansar.","haven"),
("Think about what gave you energy today.","Pense à ce qui t’a donné de l’énergie aujourd’hui.","Piensa en lo que te dio energía hoy.","log"),
("A slow breathing exercise can help you settle.","Un exercice de respiration lente peut t’aider à te poser.","Un ejercicio de respiración lenta puede ayudarte a calmarte.","haven"),
("Your body repairs and renews while you sleep.","Ton corps se répare et se renouvelle pendant ton sommeil.","Tu cuerpo se repara y se renueva mientras duermes.","learn"),
("Dim the lights and let your mind slow down.","Baisse la lumière et laisse ton esprit ralentir.","Baja las luces y deja que tu mente vaya más despacio.","haven"),
("Your cycle is a rhythm, not a rule. Learn yours.","Ton cycle est un rythme, pas une règle. Apprends à connaître le tien.","Tu ciclo es un ritmo, no una regla. Conoce el tuyo.","cycle"),
("Sleep well. Fresh energy tomorrow.","Dors bien. De l’énergie nouvelle demain.","Que duermas bien. Energía nueva mañana.","haven"),
])
P('ovulation','morning',[
("Many feel bright and confident around now. Enjoy it.","Beaucoup se sentent lumineuses et confiantes en ce moment. Profites-en.","Muchas se sienten radiantes y seguras por estos días. Disfrútalo.","cycle"),
("Your body may be close to ovulating. Here’s what that means.","Ton corps est peut-être proche de l’ovulation. Voici ce que ça veut dire.","Tu cuerpo puede estar cerca de ovular. Esto es lo que significa.","learn"),
("A glass of water is a lovely way to start mid-cycle days.","Un verre d’eau, c’est une jolie façon de commencer les jours de milieu de cycle.","Un vaso de agua es una forma preciosa de empezar los días de mitad de ciclo.","log"),
("Some notice clear, stretchy discharge now. That’s normal.","Certaines remarquent des pertes claires et filantes. C’est normal.","Algunas notan un flujo claro y elástico ahora. Es normal.","learn"),
("Lovely energy for connection. Call someone you love.","Une belle énergie pour les liens. Appelle quelqu’un que tu aimes.","Una energía preciosa para conectar. Llama a alguien que quieras.","cycle"),
("Movement may feel strong today. Enjoy it gently.","Bouger peut sembler facile aujourd’hui. Profites-en en douceur.","Moverte puede sentirse fuerte hoy. Disfrútalo con suavidad.","learn"),
("A one-sided twinge mid-cycle can be normal for some.","Un petit pincement d’un côté en milieu de cycle peut être normal.","Una punzada de un lado a mitad de ciclo puede ser normal para algunas.","learn"),
("Noting signs today helps your predictions learn.","Noter tes signes aujourd’hui aide tes prévisions à apprendre.","Anotar tus señales hoy ayuda a que tus predicciones aprendan.","log"),
("Your fertile window may be open. Learn how it works.","Ta fenêtre fertile est peut-être ouverte. Découvre comment elle fonctionne.","Tu ventana fértil puede estar abierta. Descubre cómo funciona.","cycle"),
("Start the day with a few slow breaths and a stretch.","Commence la journée par quelques respirations lentes et un étirement.","Empieza el día con unas respiraciones lentas y un estiramiento.","haven"),
("Feeling social? Make time for people who lift you.","Envie de voir du monde ? Prends du temps pour les gens qui te font du bien.","¿Con ganas de gente? Haz tiempo para quienes te hacen bien.","cycle"),
("A nourishing breakfast for a steady day.","Un petit-déjeuner nourrissant pour une journée stable.","Un desayuno nutritivo para un día estable.","learn"),
("Your temperature may rise a little after ovulation. Curious?","Ta température peut monter un peu après l’ovulation. Curieuse ?","Tu temperatura puede subir un poco después de ovular. ¿Curiosidad?","learn"),
("Shine as much as you like today.","Brille autant que tu veux aujourd’hui.","Brilla todo lo que quieras hoy.","cycle"),
])
P('ovulation','afternoon',[
("Pause for some water and a stretch.","Fais une pause pour boire un peu d’eau et t’étirer.","Haz una pausa para beber agua y estirarte.","log"),
("A mid-cycle walk can feel extra good.","Une marche en milieu de cycle peut faire encore plus de bien.","Una caminata a mitad de ciclo puede sentar especialmente bien.","learn"),
("Notice any twinges or changes today.","Observe les petits tiraillements ou changements aujourd’hui.","Nota cualquier punzada o cambio hoy.","log"),
("Breathe out slowly, three times. Feel lighter?","Expire lentement, trois fois. Plus légère ?","Exhala despacio, tres veces. ¿Más ligera?","haven"),
("A crunchy, colourful snack fuels your afternoon.","Une collation croquante et colorée nourrit ton après-midi.","Un tentempié crujiente y de colores da energía a tu tarde.","learn"),
("A good moment to speak up for what you need.","Un bon moment pour dire ce dont tu as besoin.","Un buen momento para pedir lo que necesitas.","cycle"),
("Many feel more energetic now. Pace yourself kindly.","Beaucoup ont plus d’énergie en ce moment. Garde un rythme doux.","Muchas tienen más energía ahora. Ve a tu ritmo con amabilidad.","cycle"),
("Need a quick reset? Two calm minutes can help.","Besoin de souffler ? Deux minutes de calme peuvent aider.","¿Necesitas un respiro? Dos minutos de calma pueden ayudar.","haven"),
("Your cycle shapes your energy. See how.","Ton cycle influence ton énergie. Découvre comment.","Tu ciclo influye en tu energía. Mira cómo.","cycle"),
("Sunlight and fresh air are lovely mid-cycle.","Le soleil et l’air frais font du bien en milieu de cycle.","El sol y el aire fresco sientan bien a mitad de ciclo.","haven"),
("Want to understand ovulation better? There’s a lesson for that.","Envie de mieux comprendre l’ovulation ? Il y a une leçon pour ça.","¿Quieres entender mejor la ovulación? Hay una lección para eso.","learn"),
("Stand up, shake out your hands, roll your neck.","Lève-toi, secoue tes mains, fais rouler ta nuque.","Ponte de pie, sacude las manos y gira el cuello.","relief"),
("If mid-cycle pain is strong, it’s okay to ask a doctor.","Si la douleur de milieu de cycle est forte, tu peux en parler à un médecin.","Si el dolor de mitad de ciclo es fuerte, está bien consultar a un médico.","learn"),
("Something inspiring to read could be nice right now.","Une lecture inspirante pourrait te faire du bien maintenant.","Algo inspirador para leer podría sentarte bien ahora.","grow"),
])
P('ovulation','evening',[
("Slow down for the evening. You did well today.","Ralentis pour la soirée. Tu as bien géré aujourd’hui.","Baja el ritmo esta noche. Lo hiciste bien hoy.","haven"),
("A short stretch before bed lets the day go.","Un petit étirement avant de dormir laisse partir la journée.","Un estiramiento corto antes de dormir deja ir el día.","relief"),
("Log any signs you noticed today.","Note les signes que tu as remarqués aujourd’hui.","Registra las señales que notaste hoy.","log"),
("A cosy, early-ish night keeps your energy steady.","Une soirée douce et un coucher pas trop tard gardent ton énergie stable.","Una noche acogedora y acostarte temprano mantienen tu energía estable.","haven"),
("A few pages of a good book before sleep?","Quelques pages d’un bon livre avant de dormir ?","¿Unas páginas de un buen libro antes de dormir?","grow"),
("Breathe in for four, out for six. Repeat.","Inspire sur quatre, expire sur six. Recommence.","Inhala en cuatro, exhala en seis. Repite.","haven"),
("Water, lights low, phone away.","De l’eau, lumière douce, téléphone de côté.","Agua, luz tenue y el teléfono lejos.","haven"),
("Your body is doing quiet, clever work tonight.","Ton corps fait un travail discret et intelligent ce soir.","Tu cuerpo hace un trabajo silencioso e inteligente esta noche.","learn"),
("Note how you felt today. Patterns show over time.","Note comment tu t’es sentie aujourd’hui. Les tendances apparaissent avec le temps.","Anota cómo te sentiste hoy. Los patrones aparecen con el tiempo.","log"),
("Let your mind settle with a calming sound.","Laisse ton esprit se poser avec un son apaisant.","Deja que tu mente se calme con un sonido relajante.","haven"),
("Your rhythm is yours. See what’s next in your cycle.","Ton rythme t’appartient. Découvre la suite de ton cycle.","Tu ritmo es tuyo. Mira lo que viene en tu ciclo.","cycle"),
("Rest well. Tomorrow can be gentle too.","Repose-toi bien. Demain peut être doux aussi.","Descansa bien. Mañana también puede ser suave.","haven"),
("A warm, nourishing dinner helps you wind down.","Un dîner chaud et nourrissant t’aide à ralentir.","Una cena caliente y nutritiva te ayuda a relajarte.","learn"),
("Thank your body for its rhythm today.","Remercie ton corps pour son rythme aujourd’hui.","Agradece a tu cuerpo su ritmo de hoy.","cycle"),
])
P('luteal','morning',[
("This phase can feel slower. That’s normal.","Cette phase peut sembler plus lente. C’est normal.","Esta fase puede sentirse más lenta. Es normal.","cycle"),
("Steady meals with protein and fibre can ease cravings.","Des repas réguliers avec protéines et fibres peuvent calmer les envies.","Comidas regulares con proteína y fibra pueden calmar los antojos.","learn"),
("Start with water. Bloating often eases with steady sips.","Commence par de l’eau. Les ballonnements se calment souvent avec des petites gorgées.","Empieza con agua. La hinchazón suele aliviarse con sorbos frecuentes.","relief"),
("A calm morning routine can support your mood this week.","Une routine matinale calme peut soutenir ton humeur cette semaine.","Una rutina de mañana tranquila puede apoyar tu ánimo esta semana.","haven"),
("Feeling tender or tired? You’re not imagining it.","Sensible ou fatiguée ? Tu ne l’imagines pas.","¿Sensible o cansada? No te lo estás imaginando.","learn"),
("Gentle movement like yoga can lift your mood.","Un mouvement doux comme le yoga peut améliorer ton humeur.","Un movimiento suave como el yoga puede mejorar tu ánimo.","relief"),
("Plan a lighter day if you can.","Prévois une journée plus légère si tu peux.","Planea un día más ligero si puedes.","cycle"),
("Nuts, seeds and greens bring magnesium your body may welcome.","Noix, graines et légumes verts apportent du magnésium bienvenu.","Frutos secos, semillas y verduras aportan magnesio que tu cuerpo agradece.","learn"),
("Note your mood today. It helps you see patterns.","Note ton humeur aujourd’hui. Ça t’aide à voir des tendances.","Anota tu ánimo hoy. Te ayuda a ver patrones.","log"),
("Your period may come in a week or two. Here’s what to expect.","Tes règles arriveront peut-être dans une ou deux semaines. Voici à quoi t’attendre.","Tu periodo puede llegar en una o dos semanas. Esto es lo que puedes esperar.","cycle"),
("Breathe in slowly, pause, then breathe out a little longer.","Inspire lentement, fais une pause, puis expire un peu plus longtemps.","Inhala despacio, haz una pausa y exhala un poco más largo.","haven"),
("A breakfast with protein keeps energy steadier.","Un petit-déjeuner avec des protéines garde l’énergie plus stable.","Un desayuno con proteína mantiene la energía más estable.","learn"),
("Less caffeine may ease tender breasts for some.","Moins de caféine peut soulager la sensibilité des seins chez certaines.","Menos cafeína puede aliviar la sensibilidad en los pechos a algunas.","learn"),
("You deserve patience today, especially from yourself.","Tu mérites de la patience aujourd’hui, surtout de ta part.","Mereces paciencia hoy, sobre todo la tuya.","haven"),
])
P('luteal','afternoon',[
("A water break and a short walk can lift the afternoon.","Une pause eau et une petite marche peuvent égayer l’après-midi.","Una pausa para beber agua y un paseo corto pueden animar la tarde.","relief"),
("Cravings? A balanced snack helps more than willpower.","Des envies ? Une collation équilibrée aide plus que la volonté.","¿Antojos? Un tentempié equilibrado ayuda más que la fuerza de voluntad.","learn"),
("Take a few calm breaths. You’re doing fine.","Prends quelques respirations calmes. Tu t’en sors bien.","Respira con calma unas cuantas veces. Lo estás haciendo bien.","haven"),
("Feeling irritable? It’s okay to step away for a moment.","Un peu irritable ? Tu peux t’éloigner un instant.","¿Algo irritable? Está bien apartarte un momento.","haven"),
("Stretch your back and hips for a minute.","Étire ton dos et tes hanches pendant une minute.","Estira la espalda y las caderas durante un minuto.","relief"),
("Bloated? Gentle movement and water can help.","Ballonnée ? Un peu de mouvement et de l’eau peuvent aider.","¿Hinchada? Moverte con suavidad y beber agua pueden ayudar.","relief"),
("A cup of something warm can be comforting.","Une tasse de quelque chose de chaud peut réconforter.","Una taza de algo caliente puede reconfortarte.","relief"),
("Check in with your body: what does it need?","Écoute ton corps : de quoi a-t-il besoin ?","Escucha a tu cuerpo: ¿qué necesita?","log"),
("PMS is common. Knowing it helps you be kind to yourself.","Le SPM est courant. Le connaître t’aide à être douce avec toi.","El SPM es común. Conocerlo te ayuda a ser amable contigo.","learn"),
("A kind word to yourself goes a long way today.","Un mot doux pour toi-même compte beaucoup aujourd’hui.","Una palabra amable para ti misma vale mucho hoy.","haven"),
("Lower energy is normal now. Pace yourself.","Moins d’énergie, c’est normal en ce moment. Va à ton rythme.","Tener menos energía es normal ahora. Ve a tu ritmo.","cycle"),
("A short chapter of something uplifting?","Un petit chapitre de quelque chose de réconfortant ?","¿Un capítulo corto de algo que te anime?","grow"),
("Daylight helps your mood. Step outside if you can.","La lumière du jour aide ton humeur. Sors un peu si tu peux.","La luz del día ayuda a tu ánimo. Sal un rato si puedes.","haven"),
("Big feelings? They’re welcome here.","Des émotions fortes ? Elles sont bienvenues ici.","¿Emociones intensas? Aquí son bienvenidas.","learn"),
])
P('luteal','evening',[
("Early night, warm drink, soft lights.","Coucher tôt, boisson chaude, lumière douce.","Acostarte temprano, una bebida caliente y luz suave.","haven"),
("Sleep may feel lighter in this phase. A calm routine helps.","Le sommeil peut être plus léger dans cette phase. Une routine calme aide.","El sueño puede ser más ligero en esta fase. Una rutina tranquila ayuda.","haven"),
("A warm shower can ease tension before bed.","Une douche chaude peut relâcher les tensions avant de dormir.","Una ducha caliente puede aliviar la tensión antes de dormir.","relief"),
("Note how today felt. You’re learning your pattern.","Note comment s’est passée ta journée. Tu apprends à connaître ton rythme.","Anota cómo fue el día. Estás conociendo tu patrón.","log"),
("A soothing sound or meditation could help you settle.","Un son apaisant ou une méditation pourrait t’aider à te poser.","Un sonido relajante o una meditación pueden ayudarte a calmarte.","haven"),
("Your period may be getting closer. Is your kit ready?","Tes règles approchent peut-être. Ta trousse est prête ?","Tu periodo puede estar cerca. ¿Tienes tu kit listo?","cycle"),
("Gentle stretches can ease a heavy, achy evening.","Des étirements doux peuvent soulager une soirée lourde et douloureuse.","Estiramientos suaves pueden aliviar una noche pesada y dolorida.","relief"),
("Screens down a little earlier tonight?","Les écrans de côté un peu plus tôt ce soir ?","¿Dejar las pantallas un poco antes esta noche?","haven"),
("A comforting book can carry you off to sleep.","Un livre réconfortant peut t’emmener vers le sommeil.","Un libro reconfortante puede llevarte al sueño.","grow"),
("Breathe out slowly and let the day go.","Expire lentement et laisse partir la journée.","Exhala despacio y deja ir el día.","haven"),
("If PMS feels heavy every month, a doctor can help.","Si le SPM est lourd chaque mois, un médecin peut t’aider.","Si el SPM se siente pesado cada mes, un médico puede ayudarte.","learn"),
("A warm, simple dinner and rest. That’s plenty.","Un dîner simple et chaud, puis du repos. C’est largement assez.","Una cena sencilla y caliente, y descanso. Con eso basta.","learn"),
("You handled today with care. Rest now.","Tu as traversé cette journée avec soin. Repose-toi maintenant.","Llevaste el día con cuidado. Ahora descansa.","haven"),
("Tomorrow can be soft too.","Demain peut être doux aussi.","Mañana también puede ser suave.","haven"),
])
CHECK = {
'morning':[("How are you feeling this morning?","Comment te sens-tu ce matin ?","¿Cómo te sientes esta mañana?"),("How did you sleep?","Comment as-tu dormi ?","¿Cómo dormiste?"),("How is your body today?","Comment va ton corps aujourd’hui ?","¿Cómo está tu cuerpo hoy?"),("What do you need today?","De quoi as-tu besoin aujourd’hui ?","¿Qué necesitas hoy?"),("How’s your energy?","Comment est ton énergie ?","¿Qué tal tu energía?"),("How are you, really?","Comment vas-tu, vraiment ?","¿Cómo estás, de verdad?"),("Anything feeling tender today?","Quelque chose de sensible aujourd’hui ?","¿Algo se siente sensible hoy?"),("How’s your mood this morning?","Comment est ton humeur ce matin ?","¿Qué tal tu ánimo esta mañana?")],
'afternoon':[("How’s your day going?","Comment se passe ta journée ?","¿Cómo va tu día?"),("How are you holding up?","Comment tu tiens le coup ?","¿Cómo lo llevas?"),("How’s your energy now?","Comment est ton énergie maintenant ?","¿Qué tal tu energía ahora?"),("Have you had some water?","As-tu bu un peu d’eau ?","¿Has bebido algo de agua?"),("How is your body feeling?","Comment se sent ton corps ?","¿Cómo se siente tu cuerpo?"),("Have you eaten something nourishing?","As-tu mangé quelque chose de nourrissant ?","¿Has comido algo nutritivo?"),("Need a little pause?","Besoin d’une petite pause ?","¿Necesitas una pequeña pausa?"),("How’s your mood?","Comment est ton humeur ?","¿Qué tal tu ánimo?")],
'evening':[("How was your day?","Comment s’est passée ta journée ?","¿Cómo fue tu día?"),("How are you feeling tonight?","Comment te sens-tu ce soir ?","¿Cómo te sientes esta noche?"),("How’s your body this evening?","Comment va ton corps ce soir ?","¿Cómo está tu cuerpo esta noche?"),("Did you get a moment for yourself?","As-tu eu un moment pour toi ?","¿Tuviste un momento para ti?"),("Ready to rest?","Prête à te reposer ?","¿Lista para descansar?"),("What went well today?","Qu’est-ce qui s’est bien passé aujourd’hui ?","¿Qué salió bien hoy?"),("How’s your mood tonight?","Comment est ton humeur ce soir ?","¿Qué tal tu ánimo esta noche?"),("Anything you’d like to note?","Quelque chose que tu aimerais noter ?","¿Algo que te gustaría anotar?")],
}
INV = {
'relief':[("Tap for a gentle relief guide.","Touche pour un guide de soulagement tout doux.","Toca para ver una guía de alivio suave."),("Tap for comfort ideas that help.","Touche pour des idées de réconfort qui aident.","Toca para ideas de alivio que ayudan."),("Tap for step-by-step relief.","Touche pour un soulagement pas à pas.","Toca para un alivio paso a paso.")],
'learn':[("Tap to learn what’s happening in your body.","Touche pour découvrir ce qui se passe dans ton corps.","Toca para saber qué pasa en tu cuerpo."),("Tap for a short lesson.","Touche pour une courte leçon.","Toca para una lección breve."),("Tap to learn a little more.","Touche pour en apprendre un peu plus.","Toca para aprender un poco más.")],
'breast':[("Tap for this month’s breast check, step by step.","Touche pour l’auto-examen des seins du mois, pas à pas.","Toca para la autoexploración mamaria del mes, paso a paso."),("It only takes a few minutes. Tap to begin.","Ça ne prend que quelques minutes. Touche pour commencer.","Solo lleva unos minutos. Toca para empezar."),("Tap for a calm, guided check.","Touche pour un examen calme et guidé.","Toca para una exploración tranquila y guiada.")],
'haven':[("Tap for a calm moment in Haven.","Touche pour un moment de calme dans Refuge.","Toca para un momento de calma en Refugio."),("Tap for a breathing break.","Touche pour une pause respiration.","Toca para una pausa de respiración."),("Tap for something soothing.","Touche pour quelque chose d’apaisant.","Toca para algo relajante.")],
'grow':[("Tap to open the Grow library.","Touche pour ouvrir la bibliothèque Grandir.","Toca para abrir la biblioteca Crecer."),("Tap for something good to read.","Touche pour une bonne lecture.","Toca para algo bueno que leer."),("Tap to read a few pages.","Touche pour lire quelques pages.","Toca para leer unas páginas.")],
'cycle':[("Tap to see where you are in your cycle.","Touche pour voir où tu en es dans ton cycle.","Toca para ver en qué punto de tu ciclo estás."),("Tap to see your phase today.","Touche pour voir ta phase du jour.","Toca para ver tu fase de hoy."),("Tap to explore your cycle.","Touche pour explorer ton cycle.","Toca para explorar tu ciclo.")],
'log':[("Tap to log how you feel.","Touche pour noter comment tu te sens.","Toca para registrar cómo te sientes."),("Tap to add a quick note.","Touche pour ajouter une petite note.","Toca para añadir una nota rápida."),("Tap to check in with Softflow.","Touche pour faire le point avec Softflow.","Toca para hacer tu registro en Softflow.")],
}
GREET = {
'morning':[("Good morning, {0}","Bonjour, {0}","Buenos días, {0}"),("Morning, {0}","Bien le bonjour, {0}","Hola, {0}, buen día"),("Hello, {0}","Coucou, {0}","Hola, {0}")],
'afternoon':[("Hi {0}, just checking in","Coucou {0}, je prends de tes nouvelles","Hola {0}, solo para saber de ti"),("A little pause, {0}","Une petite pause, {0}","Una pequeña pausa, {0}"),("Good afternoon, {0}","Bon après-midi, {0}","Buenas tardes, {0}")],
'evening':[("Good evening, {0}","Bonsoir, {0}","Buenas noches, {0}"),("Evening, {0}","Doux soir, {0}","Hola, {0}, ya es de noche"),("Winding down, {0}?","On ralentit, {0} ?","¿Bajando el ritmo, {0}?")],
}
EXTRA = [("It’s a good week for your monthly breast check.","C’est une bonne semaine pour ton auto-examen mensuel des seins.","Es una buena semana para tu autoexploración mamaria mensual.","breast"),
("Log your last period so these notes can follow your cycle.","Note tes dernières règles pour que ces messages suivent ton cycle.","Registra tu último periodo para que estos mensajes sigan tu ciclo.","log")]
ROUTES = {'relief':'/?tab=relief&view=relief','learn':'/?tab=relief&view=learn','breast':'/?tab=relief&view=breast','haven':'/?tab=haven','grow':'/?tab=haven&section=grow','cycle':'/?tab=rhythm','log':'/?tab=pulse'}

import json, re, os
os.chdir(os.path.join(os.path.dirname(__file__), '..', '..'))
j = lambda s: json.dumps(s, ensure_ascii=False)
out = ["import { tx } from './i18n.js'",
"// Daily check-ins: generated by scripts/notify/pool.py (edit there, then run it). Calm, caring, no medical claims, no guilt.",
"// Every note = greeting (title) + a phase/slot line about caring for her body + a check-in question + an invite to a fitting screen.",
f"export const ROUTES = {j(ROUTES)}",
"export const SLOTS = ['morning', 'afternoon', 'evening']",
"export const PHASES = ['period', 'follicular', 'ovulation', 'luteal']",
"export const GREET = {"]
for s, rows in GREET.items(): out.append(f"  {s}: [{', '.join(f'n => tx({j(r[0])}, [n])' for r in rows)}],")
out.append("}")
out.append("// LINES[phase][slot] = [[text, route], …] (14 each, so a line never repeats within two weeks)")
out.append("export const LINES = {")
for ph in ['period','follicular','ovulation','luteal']:
  out.append(f"  {ph}: {{")
  for s in ['morning','afternoon','evening']:
    out.append(f"    {s}: [")
    for r in L[(ph,s)]: out.append(f"      [tx({j(r[0])}), '{r[3]}'],")
    out.append("    ],")
  out.append("  },")
out.append("}")
out.append("export const CHECKINS = {")
for s, rows in CHECK.items(): out.append(f"  {s}: [{', '.join(f'tx({j(r[0])})' for r in rows)}],")
out.append("}")
out.append("export const INVITES = {")
for k, rows in INV.items(): out.append(f"  {k}: [{', '.join(f'tx({j(r[0])})' for r in rows)}],")
out.append("}")
out.append(f"export const BREAST_LINE = [tx({j(EXTRA[0][0])}), 'breast']")
out.append(f"export const START_LINE = [tx({j(EXTRA[1][0])}), 'log']")
open('src/notifyMessages.js','w').write('\n'.join(out) + '\n')
# translations
pairs = []
for rows in L.values(): pairs += [(r[0], r[1], r[2]) for r in rows]
for d in (CHECK, INV, GREET):
  for rows in d.values(): pairs += [(r[0], r[1], r[2]) for r in rows]
pairs += [(r[0], r[1], r[2]) for r in EXTRA]
for i, f in [(1, 'src/locales/fr.js'), (2, 'src/locales/es.js')]:
  s = open(f).read()
  add = []
  for p in pairs:
    key = j(p[0])
    if re.search(r'^\s*' + re.escape(key) + r'\s*:', s, re.M):
      s = re.sub(r'^(\s*)' + re.escape(key) + r'\s*:.*$', lambda m: f'{m.group(1)}{key}: {j(p[i])},', s, count=1, flags=re.M)
    else: add.append(f' {key}: {j(p[i])},')
  if add:
    s = s.rstrip(); assert s.endswith('}'); s = s[:-1].rstrip(); s = s if s.endswith(',') else s + ','
    s += '\n' + '\n'.join(add) + '\n}\n'
  open(f, 'w').write(s)
print('lines', sum(len(v) for v in L.values()), 'strings', len(pairs))
