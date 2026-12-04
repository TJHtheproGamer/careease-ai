package careease.food;

/**
 * The healthy recipes CareEase suggests: home cooking that older people in Malaysia know - Malay, Chinese and Indian
 * favourites like nasi lemak, asam pedas, kopitiam toast and rasam - made with less salt, sugar and fat. Each serves 2. General healthy-eating ideas, not a diet prescribed for anyone.
 */
public final class RecipeBook {
    private static final Recipe[] ALL = {
            new Recipe("OAT_BANANA", "🥣", "BREAKFAST", 10,
                    new String[] {"Oat porridge with banana", "Bubur oat dengan pisang", "香蕉燕麦粥", "வாழைப்பழ ஓட்ஸ் கஞ்சி"},
                    new String[] {"OATS", "MILK", "BANANA"}, new double[] {80.0, 400.0, 1.0}, new String[] {"G", "ML", "PCS"},
                    new String[][] {
                    {"Put the oats and milk in a small pot.", "Cook on low heat for 5 minutes, stirring, until soft and creamy.", "Slice the banana on top. No sugar needed - the banana is sweet."},
                    {"Masukkan oat dan susu ke dalam periuk kecil.", "Masak dengan api perlahan selama 5 minit sambil dikacau hingga lembut.", "Hiris pisang di atasnya. Tak perlu gula - pisang sudah manis."},
                    {"把燕麦和牛奶放进小锅里。", "小火煮5分钟，边煮边搅，直到软滑。", "把香蕉切片放在上面。不用加糖，香蕉本身就甜。"},
                    {"ஓட்ஸையும் பாலையும் ஒரு சிறிய பாத்திரத்தில் போடுங்கள்.", "மிதமான தீயில் 5 நிமிடம் கிளறியபடி மென்மையாகும் வரை வேகவையுங்கள்.", "மேலே வாழைப்பழத்தை நறுக்கிப் போடுங்கள். சர்க்கரை தேவையில்லை - வாழைப்பழமே இனிப்பு."}},
                    new String[] {"SOFT", "HIGH_FIBRE", "LOW_SALT", "HEART"}),
            new Recipe("FISH_CONGEE", "🍲", "BREAKFAST", 40,
                    new String[] {"Ginger fish porridge", "Bubur ikan halia", "姜丝鱼片粥", "இஞ்சி மீன் கஞ்சி"},
                    new String[] {"RICE", "FISH", "GINGER", "SPRING_ONION"}, new double[] {100.0, 150.0, 3.0, 1.0}, new String[] {"G", "G", "SLICE", "STALK"},
                    new String[][] {
                    {"Wash the rice and boil it in 1.5 litres of water.", "Simmer on low heat for 30 minutes, stirring now and then, until creamy.", "Add thin slices of fish and ginger and cook for 3 minutes.", "Top with spring onion. Taste before adding any salt."},
                    {"Basuh beras dan rebus dengan 1.5 liter air.", "Reneh dengan api perlahan selama 30 minit, kacau sekali-sekala, hingga pekat.", "Masukkan hirisan nipis ikan dan halia, masak 3 minit.", "Tabur daun bawang. Rasa dahulu sebelum tambah garam."},
                    {"米洗净，加1.5升水煮开。", "小火熬30分钟，不时搅拌，直到绵滑。", "放入鱼片和姜丝，煮3分钟。", "撒上葱花。先尝味道，再决定要不要加盐。"},
                    {"அரிசியைக் கழுவி 1.5 லிட்டர் தண்ணீரில் கொதிக்க வையுங்கள்.", "மிதமான தீயில் 30 நிமிடம் அவ்வப்போது கிளறி, கஞ்சியாகும் வரை வேகவையுங்கள்.", "மெல்லிய மீன் துண்டுகளையும் இஞ்சியையும் சேர்த்து 3 நிமிடம் வேகவையுங்கள்.", "வெங்காயத்தாள் தூவுங்கள். உப்பு சேர்க்கும் முன் சுவைத்துப் பாருங்கள்."}},
                    new String[] {"SOFT", "PROTEIN", "LOW_SALT"}),
            new Recipe("EGG_SANDWICH", "🥪", "BREAKFAST", 15,
                    new String[] {"Egg and cucumber sandwich", "Sandwic telur dan timun", "鸡蛋黄瓜三明治", "முட்டை வெள்ளரி சாண்ட்விச்"},
                    new String[] {"BREAD", "EGG", "CUCUMBER"}, new double[] {4.0, 2.0, 0.5}, new String[] {"SLICE", "PCS", "PCS"},
                    new String[][] {
                    {"Boil the eggs for 10 minutes, then cool them in cold water.", "Peel the eggs and mash them with a fork.", "Spread on the bread and add thin cucumber slices."},
                    {"Rebus telur selama 10 minit, kemudian sejukkan dalam air sejuk.", "Kupas telur dan lenyek dengan garpu.", "Sapu pada roti dan letak hirisan nipis timun."},
                    {"鸡蛋煮10分钟，再放进冷水里冷却。", "剥壳，用叉子压碎。", "抹在面包上，再放几片薄黄瓜。"},
                    {"முட்டைகளை 10 நிமிடம் வேகவைத்து, குளிர்ந்த நீரில் ஆறவையுங்கள்.", "தோலுரித்து முள்கரண்டியால் மசியுங்கள்.", "ரொட்டியில் தடவி, மெல்லிய வெள்ளரித் துண்டுகளை வையுங்கள்."}},
                    new String[] {"PROTEIN", "HIGH_FIBRE"}),
            new Recipe("STEAMED_FISH", "🐟", "LUNCH", 20,
                    new String[] {"Steamed fish with ginger", "Ikan stim halia", "姜葱蒸鱼", "இஞ்சி ஆவி மீன்"},
                    new String[] {"FISH", "GINGER", "SPRING_ONION", "SOY_SAUCE"}, new double[] {300.0, 4.0, 2.0, 1.0}, new String[] {"G", "SLICE", "STALK", "TBSP"},
                    new String[][] {
                    {"Put the fish on a plate and lay the ginger slices on top.", "Steam for 8 to 10 minutes, until the fish flakes easily.", "Pour over the low-salt soy sauce and add the spring onion."},
                    {"Letak ikan di atas pinggan dan susun hirisan halia di atasnya.", "Kukus 8 hingga 10 minit, hingga isi ikan mudah tercerai.", "Tuang kicap rendah garam dan tabur daun bawang."},
                    {"把鱼放在盘子上，铺上姜片。", "蒸8到10分钟，直到鱼肉容易散开。", "淋上低盐酱油，撒上葱。"},
                    {"மீனை ஒரு தட்டில் வைத்து மேலே இஞ்சித் துண்டுகளை வையுங்கள்.", "மீன் எளிதில் பிரியும் வரை 8 முதல் 10 நிமிடம் ஆவியில் வேகவையுங்கள்.", "உப்பு குறைந்த சோயா சாஸ் ஊற்றி வெங்காயத்தாள் சேருங்கள்."}},
                    new String[] {"SOFT", "PROTEIN", "HEART", "LOW_SALT", "LOW_SUGAR"}),
            new Recipe("TOFU_VEG_RICE", "🥦", "LUNCH", 30,
                    new String[] {"Tofu and vegetables with brown rice", "Tauhu dan sayur dengan nasi beras perang", "豆腐炒蔬菜配糙米饭", "டோஃபு காய்கறி பழுப்பு அரிசிச் சாதம்"},
                    new String[] {"BROWN_RICE", "TOFU", "BROCCOLI", "CARROT", "GARLIC", "OIL", "SOY_SAUCE"}, new double[] {150.0, 1.0, 1.0, 1.0, 2.0, 1.0, 1.0}, new String[] {"G", "PCS", "PCS", "PCS", "CLOVE", "TBSP", "TSP"},
                    new String[][] {
                    {"Cook the brown rice in the rice cooker.", "Fry the garlic in a little oil, then add tofu cubes until golden.", "Add the broccoli and carrot with 2 spoons of water; cover and cook for 4 minutes.", "Season with a little low-salt soy sauce and serve with the rice."},
                    {"Masak beras perang dalam periuk nasi.", "Tumis bawang putih dengan sedikit minyak, kemudian masukkan kiub tauhu hingga keemasan.", "Masukkan brokoli dan lobak merah dengan 2 sudu air; tutup dan masak 4 minit.", "Perasakan dengan sedikit kicap rendah garam dan hidang dengan nasi."},
                    {"用电饭锅煮糙米饭。", "少许油爆香蒜，再放豆腐块煎到金黄。", "加入西兰花和胡萝卜，再加2勺水，盖上煮4分钟。", "加一点低盐酱油调味，配饭吃。"},
                    {"பழுப்பு அரிசியை ரைஸ் குக்கரில் சமையுங்கள்.", "சிறிது எண்ணெயில் பூண்டை வதக்கி, டோஃபு துண்டுகளைப் பொன்னிறமாக வறுங்கள்.", "ப்ரோக்கோலி, கேரட், 2 கரண்டி தண்ணீர் சேர்த்து மூடி 4 நிமிடம் வேகவையுங்கள்.", "சிறிது உப்பு குறைந்த சோயா சாஸ் சேர்த்து சாதத்துடன் பரிமாறுங்கள்."}},
                    new String[] {"HIGH_FIBRE", "HEART", "LOW_SUGAR", "PROTEIN"}),
            new Recipe("CHICKEN_SOUP", "🍜", "LUNCH", 45,
                    new String[] {"Chicken and vegetable soup", "Sup ayam dan sayur", "鸡肉蔬菜汤", "கோழி காய்கறி சூப்"},
                    new String[] {"CHICKEN", "CARROT", "POTATO", "ONION"}, new double[] {250.0, 1.0, 2.0, 1.0}, new String[] {"G", "PCS", "PCS", "PCS"},
                    new String[][] {
                    {"Cut the chicken, carrot, potato and onion into small pieces.", "Put everything in a pot with 1.5 litres of water and bring to the boil.", "Simmer on low heat for 35 minutes, until everything is soft.", "Add a pinch of salt and pepper at the end, to taste."},
                    {"Potong ayam, lobak merah, kentang dan bawang besar kecil-kecil.", "Masukkan semua ke dalam periuk dengan 1.5 liter air dan didihkan.", "Reneh dengan api perlahan selama 35 minit hingga semuanya lembut.", "Tambah secubit garam dan lada sulah di akhir, ikut selera."},
                    {"把鸡肉、胡萝卜、马铃薯和洋葱切小块。", "全部放进锅里，加1.5升水煮开。", "小火炖35分钟，直到全部软烂。", "最后加一小撮盐和胡椒，按口味调整。"},
                    {"கோழி, கேரட், உருளைக்கிழங்கு, வெங்காயத்தைச் சிறு துண்டுகளாக வெட்டுங்கள்.", "எல்லாவற்றையும் 1.5 லிட்டர் தண்ணீருடன் பாத்திரத்தில் போட்டுக் கொதிக்க வையுங்கள்.", "எல்லாம் மென்மையாகும் வரை மிதமான தீயில் 35 நிமிடம் வேகவையுங்கள்.", "கடைசியில் ஒரு சிட்டிகை உப்பும் மிளகும் சுவைக்கேற்பச் சேருங்கள்."}},
                    new String[] {"SOFT", "PROTEIN", "LOW_SUGAR"}),
            new Recipe("DHAL", "🍛", "DINNER", 30,
                    new String[] {"Lentil dhal with spinach", "Dhal kacang dengan bayam", "菠菜扁豆咖喱", "கீரைப் பருப்புக் கூட்டு"},
                    new String[] {"LENTILS", "TOMATO", "ONION", "GARLIC", "TURMERIC", "OIL", "SPINACH"}, new double[] {150.0, 1.0, 1.0, 2.0, 1.0, 1.0, 100.0}, new String[] {"G", "PCS", "PCS", "CLOVE", "TSP", "TBSP", "G"},
                    new String[][] {
                    {"Rinse the lentils and boil them in 750 ml of water with the turmeric for 15 minutes.", "In a pan, soften the onion, garlic and tomato in a little oil.", "Stir this into the lentils with the spinach and cook 5 more minutes, until thick and soft."},
                    {"Bilas kacang dal dan rebus dalam 750 ml air bersama kunyit selama 15 minit.", "Dalam kuali, tumis bawang besar, bawang putih dan tomato dengan sedikit minyak hingga layu.", "Masukkan ke dalam dhal bersama bayam dan masak 5 minit lagi hingga pekat dan lembut."},
                    {"扁豆洗净，加750毫升水和黄姜粉煮15分钟。", "另起锅，用少许油把洋葱、蒜和番茄炒软。", "倒进扁豆里，加入菠菜，再煮5分钟，直到浓稠软烂。"},
                    {"பருப்பைக் கழுவி, மஞ்சள் தூளுடன் 750 மி.லி தண்ணீரில் 15 நிமிடம் வேகவையுங்கள்.", "ஒரு வாணலியில் சிறிது எண்ணெயில் வெங்காயம், பூண்டு, தக்காளியை வதக்குங்கள்.", "இதைக் கீரையுடன் பருப்பில் சேர்த்து, கெட்டியாகும் வரை மேலும் 5 நிமிடம் வேகவையுங்கள்."}},
                    new String[] {"SOFT", "HIGH_FIBRE", "PROTEIN", "LOW_SUGAR", "HEART"}),
            new Recipe("STEAMED_EGG", "🥚", "DINNER", 20,
                    new String[] {"Silky steamed egg", "Telur kukus lembut", "水蒸蛋", "மென்மையான ஆவி முட்டை"},
                    new String[] {"EGG", "SPRING_ONION", "SOY_SAUCE"}, new double[] {3.0, 1.0, 1.0}, new String[] {"PCS", "STALK", "TSP"},
                    new String[][] {
                    {"Beat the eggs with 300 ml of warm water.", "Pour through a sieve into a bowl and cover it with a plate.", "Steam on low heat for 12 minutes, until just set.", "Add a few drops of low-salt soy sauce and the spring onion."},
                    {"Pukul telur dengan 300 ml air suam.", "Tapis ke dalam mangkuk dan tutup dengan pinggan.", "Kukus dengan api perlahan selama 12 minit hingga baru masak.", "Titiskan sedikit kicap rendah garam dan tabur daun bawang."},
                    {"鸡蛋加300毫升温水打匀。", "过筛倒进碗里，用盘子盖住。", "小火蒸12分钟，刚刚凝固就好。", "滴几滴低盐酱油，撒上葱花。"},
                    {"முட்டைகளை 300 மி.லி வெதுவெதுப்பான நீருடன் அடியுங்கள்.", "சல்லடையில் வடிகட்டி கிண்ணத்தில் ஊற்றி, தட்டால் மூடுங்கள்.", "மிதமான தீயில் 12 நிமிடம், கெட்டியாகும் வரை ஆவியில் வேகவையுங்கள்.", "சில துளி உப்பு குறைந்த சோயா சாஸும் வெங்காயத்தாளும் சேருங்கள்."}},
                    new String[] {"SOFT", "PROTEIN", "LOW_SUGAR"}),
            new Recipe("BAKED_CHICKEN", "🍗", "DINNER", 40,
                    new String[] {"Baked chicken with sweet potato", "Ayam bakar dengan ubi keledek", "烤鸡肉配番薯", "சர்க்கரைவள்ளிக் கிழங்குடன் சுட்ட கோழி"},
                    new String[] {"CHICKEN", "SWEET_POTATO", "CARROT", "GARLIC", "OIL"}, new double[] {300.0, 2.0, 1.0, 3.0, 1.0}, new String[] {"G", "PCS", "PCS", "CLOVE", "TBSP"},
                    new String[][] {
                    {"Heat the oven to 200°C.", "Cut the sweet potato and carrot into chunks; mix with the chicken, garlic and oil.", "Bake for 30 minutes, turning once, until the chicken is cooked through."},
                    {"Panaskan ketuhar ke 200°C.", "Potong ubi keledek dan lobak merah; gaul dengan ayam, bawang putih dan minyak.", "Bakar 30 minit, terbalikkan sekali, hingga ayam masak sepenuhnya."},
                    {"烤箱预热到200°C。", "番薯和胡萝卜切块，和鸡肉、蒜、油拌匀。", "烤30分钟，中间翻一次，直到鸡肉熟透。"},
                    {"அடுப்பை 200°C-க்குச் சூடாக்குங்கள்.", "கிழங்கையும் கேரட்டையும் துண்டுகளாக்கி, கோழி, பூண்டு, எண்ணெயுடன் கலக்குங்கள்.", "கோழி நன்கு வேகும் வரை 30 நிமிடம், ஒருமுறை திருப்பி, சுடுங்கள்."}},
                    new String[] {"PROTEIN", "HIGH_FIBRE", "HEART"}),
            new Recipe("FRUIT_YOGURT", "🍨", "SNACK", 5,
                    new String[] {"Papaya yogurt cup", "Cawan yogurt betik", "木瓜酸奶杯", "பப்பாளித் தயிர்க் கோப்பை"},
                    new String[] {"YOGURT", "PAPAYA"}, new double[] {200.0, 200.0}, new String[] {"G", "G"},
                    new String[][] {
                    {"Cut the papaya into small cubes.", "Spoon the yogurt into two cups and put the papaya on top."},
                    {"Potong betik menjadi kiub kecil.", "Sudukan yogurt ke dalam dua cawan dan letak betik di atasnya."},
                    {"木瓜切小丁。", "把酸奶舀进两个杯子，上面放木瓜。"},
                    {"பப்பாளியைச் சிறு துண்டுகளாக வெட்டுங்கள்.", "தயிரை இரண்டு கோப்பைகளில் ஊற்றி மேலே பப்பாளியை வையுங்கள்."}},
                    new String[] {"SOFT", "LOW_SALT", "PROTEIN"}),
            new Recipe("STEAMED_SWEET_POTATO", "🍠", "SNACK", 25,
                    new String[] {"Steamed sweet potato", "Ubi keledek kukus", "蒸番薯", "ஆவியில் வெந்த சர்க்கரைவள்ளிக் கிழங்கு"},
                    new String[] {"SWEET_POTATO"}, new double[] {2.0}, new String[] {"PCS"},
                    new String[][] {
                    {"Wash the sweet potatoes and cut them in half.", "Steam for 20 minutes, until soft. Eat warm - no sugar needed."},
                    {"Basuh ubi keledek dan potong dua.", "Kukus 20 minit hingga lembut. Makan panas - tak perlu gula."},
                    {"番薯洗净，切成两半。", "蒸20分钟到软。趁热吃，不用加糖。"},
                    {"கிழங்குகளைக் கழுவி இரண்டாக வெட்டுங்கள்.", "மென்மையாகும் வரை 20 நிமிடம் ஆவியில் வேகவையுங்கள். சூடாகச் சாப்பிடுங்கள் - சர்க்கரை தேவையில்லை."}},
                    new String[] {"SOFT", "HIGH_FIBRE", "LOW_SALT"}),
            new Recipe("MUNG_BEAN_SOUP", "🫘", "SNACK", 60,
                    new String[] {"Light mung bean soup", "Bubur kacang hijau kurang manis", "少糖绿豆汤", "குறைந்த இனிப்புப் பச்சைப் பயறு பாயசம்"},
                    new String[] {"MUNG_BEAN", "PANDAN"}, new double[] {100.0, 2.0}, new String[] {"G", "LEAF"},
                    new String[][] {
                    {"Soak the mung beans for 2 hours, then rinse them.", "Boil them in 1 litre of water with the knotted pandan leaves.", "Simmer for 40 minutes, until the beans are soft. Sweeten only a little, or not at all."},
                    {"Rendam kacang hijau selama 2 jam, kemudian bilas.", "Rebus dalam 1 liter air bersama daun pandan yang disimpul.", "Reneh 40 minit hingga kacang lembut. Maniskan sedikit sahaja, atau tidak langsung."},
                    {"绿豆浸泡2小时，再冲洗干净。", "加1升水和打结的香兰叶一起煮。", "小火煮40分钟到绿豆软烂。只加一点糖，或者不加。"},
                    {"பச்சைப் பயறை 2 மணி நேரம் ஊறவைத்துக் கழுவுங்கள்.", "முடிச்சிட்ட பாண்டன் இலைகளுடன் 1 லிட்டர் தண்ணீரில் கொதிக்க வையுங்கள்.", "பயறு மென்மையாகும் வரை 40 நிமிடம் வேகவையுங்கள். கொஞ்சம் மட்டும் இனிப்புச் சேருங்கள், அல்லது சேர்க்கவே வேண்டாம்."}},
                    new String[] {"HIGH_FIBRE", "LOW_SALT", "PROTEIN"}),
            new Recipe("NASI_LEMAK", "🍛", "BREAKFAST", 45,
                    new String[] {"Lighter nasi lemak", "Nasi lemak sihat", "健康版椰浆饭", "லைட் நாசி லெமாக்"},
                    new String[] {"BROWN_RICE", "COCONUT_MILK", "PANDAN", "EGG", "CUCUMBER", "ANCHOVIES", "PEANUTS", "CHILLI", "ONION", "TAMARIND", "OIL"}, new double[] {150.0, 100.0, 2.0, 2.0, 0.5, 20.0, 20.0, 4.0, 1.0, 1.0, 1.0}, new String[] {"G", "ML", "LEAF", "PCS", "PCS", "G", "G", "PCS", "PCS", "TBSP", "TSP"},
                    new String[][] {
                    {"Cook the brown rice with the light coconut milk, 250 ml of water and the knotted pandan leaves.", "Boil the eggs for 10 minutes. Slice the cucumber.", "Soak the ikan bilis in water for 10 minutes and rinse - this washes away much of the salt. Dry-roast them with the peanuts in a pan, no oil.", "Blend the chillies and onion. Cook in 1 teaspoon of oil with the tamarind for 10 minutes. No sugar - the onion is sweet.", "Serve a small scoop of rice with egg, cucumber, ikan bilis, peanuts and a little sambal."},
                    {"Masak beras perang dengan santan cair, 250 ml air dan daun pandan yang disimpul.", "Rebus telur selama 10 minit. Hiris timun.", "Rendam ikan bilis dalam air selama 10 minit dan bilas - ini membuang banyak garam. Sangai bersama kacang tanah tanpa minyak.", "Kisar cili dan bawang. Masak dengan 1 sudu kecil minyak dan asam jawa selama 10 minit. Tanpa gula - bawang sudah manis.", "Hidangkan nasi sedikit bersama telur, timun, ikan bilis, kacang dan sedikit sambal."},
                    {"糙米加淡椰浆、250毫升水和打结的香兰叶一起煮。", "鸡蛋煮10分钟。黄瓜切片。", "江鱼仔泡水10分钟再冲洗，可以去掉很多盐分。和花生一起用干锅炒香，不放油。", "辣椒和洋葱打碎，加1茶匙油和亚参煮10分钟。不加糖，洋葱本身就甜。", "盛一小份饭，配鸡蛋、黄瓜、江鱼仔、花生和少许参巴酱。"},
                    {"பழுப்பு அரிசியை லைட் தேங்காய்ப் பால், 250 மி.லி தண்ணீர், முடிச்சிட்ட பாண்டன் இலைகளுடன் வேகவையுங்கள்.", "முட்டைகளை 10 நிமிடம் வேகவையுங்கள். வெள்ளரியை நறுக்குங்கள்.", "நெத்திலியை 10 நிமிடம் தண்ணீரில் ஊறவைத்துக் கழுவுங்கள் - உப்பு நிறைய போய்விடும். வேர்க்கடலையுடன் எண்ணெய் இல்லாமல் வறுங்கள்.", "மிளகாயையும் வெங்காயத்தையும் அரைத்து, 1 தேக்கரண்டி எண்ணெய், புளியுடன் 10 நிமிடம் வேகவையுங்கள். சர்க்கரை வேண்டாம்.", "சிறிதளவு சாதத்துடன் முட்டை, வெள்ளரி, நெத்திலி, வேர்க்கடலை, கொஞ்சம் சம்பல் பரிமாறுங்கள்."}},
                    new String[] {"HIGH_FIBRE", "PROTEIN"}),
            new Recipe("ROTI_BAKAR", "🍞", "BREAKFAST", 10,
                    new String[] {"Kopitiam toast with soft-boiled eggs", "Roti bakar dan telur separuh masak", "烤面包配半生熟蛋", "கோபிதியாம் டோஸ்ட் மற்றும் அரை வேக முட்டை"},
                    new String[] {"BREAD", "EGG", "SOY_SAUCE", "PEPPER"}, new double[] {4.0, 4.0, 1.0, 0.25}, new String[] {"SLICE", "PCS", "TSP", "TSP"},
                    new String[][] {
                    {"Put the eggs in a bowl and pour boiling water over them to cover. Close with a lid and wait 7 minutes.", "Toast the wholemeal bread. Skip the butter and kaya - or use only a thin layer.", "Crack the eggs into a small bowl. Add a few drops of low-salt soy sauce and a pinch of pepper."},
                    {"Letak telur dalam mangkuk dan tuang air mendidih hingga tenggelam. Tutup dan tunggu 7 minit.", "Bakar roti mil penuh. Tak perlu mentega dan kaya - atau sapu nipis sahaja.", "Pecahkan telur ke dalam mangkuk kecil. Tambah beberapa titik kicap rendah garam dan secubit lada."},
                    {"鸡蛋放进碗里，倒入滚水盖过鸡蛋，盖上盖子等7分钟。", "全麦面包烤一烤。不抹牛油和咖椰，或者只抹薄薄一层。", "把蛋打进小碗，加几滴低盐酱油和一点胡椒粉。"},
                    {"முட்டைகளை ஒரு கிண்ணத்தில் வைத்து, மூழ்கும் அளவு கொதிநீர் ஊற்றி மூடி 7 நிமிடம் காத்திருங்கள்.", "முழு கோதுமை ரொட்டியை டோஸ்ட் செய்யுங்கள். வெண்ணெய், காயா வேண்டாம் - அல்லது மெல்லியதாக மட்டும்.", "முட்டைகளை ஒரு சிறிய கிண்ணத்தில் உடைத்து, சில துளி உப்பு குறைந்த சோயா சாஸும் சிறிது மிளகும் சேருங்கள்."}},
                    new String[] {"PROTEIN", "HIGH_FIBRE", "SOFT"}),
            new Recipe("IKAN_BAKAR", "🐟", "LUNCH", 35,
                    new String[] {"Grilled mackerel with air asam", "Ikan kembung bakar dengan air asam", "烤甘望鱼配酸辣酱", "புளிச் சாஸுடன் சுட்ட கானாங்கெளுத்தி"},
                    new String[] {"MACKEREL", "TURMERIC", "LIME", "TOMATO", "ONION", "CHILLI", "TAMARIND", "CUCUMBER", "BROWN_RICE"}, new double[] {2.0, 1.0, 3.0, 1.0, 0.5, 2.0, 1.0, 0.5, 150.0}, new String[] {"PCS", "TSP", "PCS", "PCS", "PCS", "PCS", "TBSP", "PCS", "G"},
                    new String[][] {
                    {"Cook the brown rice.", "Clean the fish and rub with turmeric and the juice of one lime. No salt needed.", "Grill or bake at 200°C for 20 minutes, turning once, until cooked through.", "For the air asam, chop the tomato, onion and chillies. Mix with the tamarind, the juice of two limes and 3 tablespoons of water.", "Serve with a quarter plate of rice and plenty of cucumber."},
                    {"Masak beras perang.", "Bersihkan ikan dan gaul dengan kunyit dan jus satu biji limau. Tak perlu garam.", "Bakar atau panggang pada 200°C selama 20 minit, terbalikkan sekali, hingga masak.", "Untuk air asam, potong tomato, bawang dan cili. Campur dengan asam jawa, jus dua biji limau dan 3 sudu besar air.", "Hidang dengan suku pinggan nasi dan banyak timun."},
                    {"糙米煮饭。", "鱼洗净，抹上黄姜粉和一颗酸柑汁。不用放盐。", "用200°C烤20分钟，中途翻面一次，直到熟透。", "酸辣酱：番茄、洋葱和辣椒切碎，加亚参、两颗酸柑汁和3汤匙水拌匀。", "配四分之一盘饭和多一些黄瓜。"},
                    {"பழுப்பு அரிசியை வேகவையுங்கள்.", "மீனைச் சுத்தம் செய்து மஞ்சளும் ஒரு எலுமிச்சைச் சாறும் தடவுங்கள். உப்பு வேண்டாம்.", "200°C-இல் 20 நிமிடம் சுடுங்கள், ஒருமுறை திருப்புங்கள்.", "தக்காளி, வெங்காயம், மிளகாயை நறுக்கி, புளி, இரண்டு எலுமிச்சைச் சாறு, 3 மேசைக்கரண்டி தண்ணீருடன் கலக்குங்கள்.", "கால் தட்டு சாதமும் நிறைய வெள்ளரியும் சேர்த்துப் பரிமாறுங்கள்."}},
                    new String[] {"PROTEIN", "HEART", "LOW_SALT", "LOW_SUGAR"}),
            new Recipe("KANGKUNG", "🥬", "LUNCH", 25,
                    new String[] {"Kangkung with a little belacan, and brown rice", "Kangkung goreng belacan ringan dan nasi perang", "马拉盏蕹菜配糙米", "லேசான பெலாச்சான் வள்ளைக்கீரையும் பழுப்பு அரிசியும்"},
                    new String[] {"BROWN_RICE", "KANGKUNG", "TOFU", "GARLIC", "CHILLI", "BELACAN", "OIL"}, new double[] {150.0, 300.0, 0.5, 3.0, 1.0, 0.5, 2.0}, new String[] {"G", "G", "PCS", "CLOVE", "PCS", "TSP", "TSP"},
                    new String[][] {
                    {"Cook the brown rice. Cut the tofu into cubes.", "Wash the kangkung well and cut into finger-length pieces.", "Fry the garlic, chilli and only half a teaspoon of belacan in the oil for 1 minute.", "Add the tofu, then the kangkung. Stir-fry on high heat for 2 minutes until just wilted. No extra salt - belacan is already salty."},
                    {"Masak beras perang. Potong tauhu menjadi kiub.", "Basuh kangkung dan potong sepanjang jari.", "Tumis bawang putih, cili dan setengah sudu kecil belacan sahaja dalam minyak selama 1 minit.", "Masukkan tauhu, kemudian kangkung. Goreng dengan api besar 2 minit hingga layu. Tak perlu garam - belacan sudah masin."},
                    {"糙米煮饭。豆腐切小块。", "蕹菜洗净，切成手指长的段。", "用油爆香蒜、辣椒和半茶匙马拉盏，约1分钟。", "加入豆腐，再放蕹菜，大火炒2分钟到刚软。不要再加盐，马拉盏已经够咸。"},
                    {"பழுப்பு அரிசியை வேகவையுங்கள். டோஃபுவைச் சதுரங்களாக வெட்டுங்கள்.", "வள்ளைக்கீரையை நன்கு கழுவி விரல் நீளத்துக்கு வெட்டுங்கள்.", "பூண்டு, மிளகாய், அரை தேக்கரண்டி பெலாச்சானை மட்டும் எண்ணெயில் 1 நிமிடம் வதக்குங்கள்.", "டோஃபு, பிறகு கீரையைச் சேர்த்து, அதிக தீயில் 2 நிமிடம் வதக்குங்கள். கூடுதல் உப்பு வேண்டாம்."}},
                    new String[] {"HIGH_FIBRE", "LOW_SUGAR", "HEART"}),
            new Recipe("ASAM_PEDAS", "🍲", "DINNER", 40,
                    new String[] {"Asam pedas fish with okra", "Asam pedas ikan dengan bendi", "亚参辣鱼配羊角豆", "வெண்டைக்காயுடன் அசாம் பெடாஸ் மீன்"},
                    new String[] {"MACKEREL", "TAMARIND", "CHILLI", "ONION", "GARLIC", "OKRA", "TOMATO", "OIL", "RICE"}, new double[] {2.0, 2.0, 4.0, 1.0, 3.0, 8.0, 1.0, 2.0, 100.0}, new String[] {"PCS", "TBSP", "PCS", "PCS", "CLOVE", "PCS", "PCS", "TSP", "G"},
                    new String[][] {
                    {"Cook the rice.", "Blend the chillies, onion and garlic. Cook the paste in the oil on low heat for 10 minutes.", "Add the tamarind and 600 ml of water and bring to the boil.", "Add the fish, okra and tomato. Simmer for 10 minutes until the fish is cooked.", "Taste before adding any salt - the sourness gives plenty of flavour."},
                    {"Masak nasi.", "Kisar cili, bawang dan bawang putih. Tumis dalam minyak dengan api perlahan selama 10 minit.", "Masukkan asam jawa dan 600 ml air, biar mendidih.", "Masukkan ikan, bendi dan tomato. Reneh 10 minit hingga ikan masak.", "Rasa dahulu sebelum tambah garam - rasa masam sudah cukup sedap."},
                    {"米煮饭。", "辣椒、洋葱和蒜打成酱，用油小火炒10分钟。", "加入亚参和600毫升水，煮开。", "放入鱼、羊角豆和番茄，小火煮10分钟到鱼熟。", "加盐前先尝味道，酸味已经很够味。"},
                    {"சாதம் வேகவையுங்கள்.", "மிளகாய், வெங்காயம், பூண்டை அரைத்து, எண்ணெயில் மிதமான தீயில் 10 நிமிடம் வதக்குங்கள்.", "புளியும் 600 மி.லி தண்ணீரும் சேர்த்துக் கொதிக்க வையுங்கள்.", "மீன், வெண்டைக்காய், தக்காளி சேர்த்து 10 நிமிடம் வேகவையுங்கள்.", "உப்பு சேர்க்கும் முன் சுவைத்துப் பாருங்கள் - புளிப்பே நல்ல சுவை தரும்."}},
                    new String[] {"PROTEIN", "HEART", "LOW_SALT", "LOW_SUGAR"}),
            new Recipe("PERIA_TELUR", "🥚", "DINNER", 20,
                    new String[] {"Bitter gourd with egg", "Peria goreng telur", "苦瓜炒蛋", "முட்டையுடன் பாகற்காய்"},
                    new String[] {"BITTER_GOURD", "EGG", "GARLIC", "SOY_SAUCE", "OIL", "BROWN_RICE"}, new double[] {1.0, 3.0, 2.0, 1.0, 2.0, 120.0}, new String[] {"PCS", "PCS", "CLOVE", "TSP", "TSP", "G"},
                    new String[][] {
                    {"Cook the brown rice.", "Cut the bitter gourd in half, scoop out the seeds and slice thinly. Blanch in boiling water for 1 minute to soften the bitterness.", "Fry the garlic in the oil, add the bitter gourd and stir-fry for 3 minutes.", "Pour in the beaten eggs, let them set a little, then stir gently. Add the low-salt soy sauce."},
                    {"Masak beras perang.", "Belah peria, buang biji dan hiris nipis. Celur dalam air mendidih 1 minit untuk kurangkan pahit.", "Tumis bawang putih dalam minyak, masukkan peria dan goreng 3 minit.", "Tuang telur yang dipukul, biar sedikit masak, kemudian kacau perlahan. Tambah kicap rendah garam."},
                    {"糙米煮饭。", "苦瓜对半切开，挖掉籽，切薄片。放进滚水烫1分钟，减少苦味。", "用油爆香蒜，加入苦瓜炒3分钟。", "倒入打散的蛋液，稍微凝固后轻轻翻炒，加低盐酱油。"},
                    {"பழுப்பு அரிசியை வேகவையுங்கள்.", "பாகற்காயை இரண்டாக வெட்டி விதை நீக்கி மெல்லியதாக நறுக்குங்கள். கசப்பு குறைய 1 நிமிடம் கொதிநீரில் போடுங்கள்.", "பூண்டை எண்ணெயில் வதக்கி, பாகற்காயைச் சேர்த்து 3 நிமிடம் வதக்குங்கள்.", "அடித்த முட்டையை ஊற்றி, சற்று வெந்ததும் மெதுவாகக் கிளறுங்கள். உப்பு குறைந்த சோயா சாஸ் சேருங்கள்."}},
                    new String[] {"PROTEIN", "LOW_SUGAR", "HIGH_FIBRE"}),
            new Recipe("RASAM", "🍵", "DINNER", 30,
                    new String[] {"Tomato rasam with brown rice and vegetables", "Rasam tomato dengan nasi perang dan sayur", "番茄辣汤配糙米和蔬菜", "பழுப்பு அரிசி, காய்கறியுடன் தக்காளி ரசம்"},
                    new String[] {"TOMATO", "TAMARIND", "GARLIC", "PEPPER", "CUMIN", "TURMERIC", "CURRY_LEAF", "OIL", "BROWN_RICE", "LENTILS", "CARROT", "BROCCOLI"}, new double[] {2.0, 1.0, 4.0, 1.0, 1.0, 0.5, 10.0, 1.0, 120.0, 60.0, 1.0, 0.5}, new String[] {"PCS", "TBSP", "CLOVE", "TSP", "TSP", "TSP", "LEAF", "TSP", "G", "G", "PCS", "PCS"},
                    new String[][] {
                    {"Cook the brown rice. Boil the lentils in 500 ml of water for 15 minutes until soft.", "Crush the garlic, pepper and cumin together.", "Heat the oil, add the curry leaves and the crushed spices for 30 seconds.", "Add the chopped tomatoes, tamarind, turmeric, the lentils with their water and 300 ml more water. Simmer for 10 minutes. Taste before adding salt.", "Steam the carrot and broccoli for 5 minutes and serve on the side."},
                    {"Masak beras perang. Rebus dal dalam 500 ml air selama 15 minit hingga lembut.", "Tumbuk bawang putih, lada hitam dan jintan putih.", "Panaskan minyak, masukkan daun kari dan rempah tumbuk selama 30 saat.", "Masukkan tomato, asam jawa, kunyit, dal bersama airnya dan 300 ml air lagi. Reneh 10 minit. Rasa sebelum tambah garam.", "Kukus lobak merah dan brokoli 5 minit dan hidang di tepi."},
                    {"糙米煮饭。扁豆加500毫升水煮15分钟到软。", "把蒜、黑胡椒和小茴香一起捣碎。", "油烧热，放咖哩叶和捣碎的香料炒30秒。", "加入切好的番茄、亚参、黄姜粉、扁豆连汤和再加300毫升水，小火煮10分钟。加盐前先尝。", "胡萝卜和西兰花蒸5分钟，放在旁边一起吃。"},
                    {"பழுப்பு அரிசியை வேகவையுங்கள். பருப்பை 500 மி.லி தண்ணீரில் 15 நிமிடம் மென்மையாகும் வரை வேகவையுங்கள்.", "பூண்டு, மிளகு, சீரகத்தை ஒன்றாக இடியுங்கள்.", "எண்ணெயைச் சூடாக்கி, கறிவேப்பிலையும் இடித்த மசாலாவும் 30 விநாடி வதக்குங்கள்.", "நறுக்கிய தக்காளி, புளி, மஞ்சள், பருப்பு நீருடன், மேலும் 300 மி.லி தண்ணீர் சேர்த்து 10 நிமிடம் கொதிக்கவிடுங்கள். உப்பு சேர்க்கும் முன் சுவையுங்கள்.", "கேரட்டையும் ப்ரோக்கோலியையும் 5 நிமிடம் ஆவியில் வேகவைத்துப் பக்கத்தில் பரிமாறுங்கள்."}},
                    new String[] {"LOW_SALT", "HEART", "HIGH_FIBRE", "SOFT"}),
            new Recipe("ROJAK_BUAH", "🍍", "SNACK", 15,
                    new String[] {"Fruit rojak, light dressing", "Rojak buah, kuah ringan", "清淡水果罗惹", "லேசான சாஸுடன் பழ ரோஜாக்"},
                    new String[] {"PINEAPPLE", "JICAMA", "GUAVA", "CUCUMBER", "TAMARIND", "CHILLI", "LIME", "PEANUTS"}, new double[] {150.0, 150.0, 1.0, 0.5, 1.0, 1.0, 1.0, 15.0}, new String[] {"G", "G", "PCS", "PCS", "TBSP", "PCS", "PCS", "G"},
                    new String[][] {
                    {"Cut the pineapple, jicama, guava and cucumber into bite-size pieces.", "For the dressing, mix the tamarind, finely chopped chilli, the lime juice and 1 tablespoon of water. No sugar or prawn paste.", "Toss the fruit in the dressing and sprinkle with crushed peanuts."},
                    {"Potong nanas, sengkuang, jambu batu dan timun sebesar suapan.", "Untuk kuah, campur asam jawa, cili cincang, jus limau dan 1 sudu besar air. Tanpa gula atau petis.", "Gaul buah dengan kuah dan tabur kacang tanah tumbuk."},
                    {"黄梨、沙葛、番石榴和黄瓜切成一口大小。", "酱汁：亚参、切碎的辣椒、酸柑汁和1汤匙水拌匀。不加糖，也不加虾膏。", "水果拌上酱汁，撒上压碎的花生。"},
                    {"அன்னாசி, சிங்காமா, கொய்யா, வெள்ளரியைச் சிறு துண்டுகளாக வெட்டுங்கள்.", "சாஸுக்கு புளி, பொடியாக நறுக்கிய மிளகாய், எலுமிச்சைச் சாறு, 1 மேசைக்கரண்டி தண்ணீர் கலக்குங்கள். சர்க்கரை, இறால் பசை வேண்டாம்.", "பழங்களைச் சாஸுடன் கலந்து, இடித்த வேர்க்கடலையைத் தூவுங்கள்."}},
                    new String[] {"HIGH_FIBRE", "LOW_SALT"}),
            new Recipe("BARLEY", "🥤", "SNACK", 50,
                    new String[] {"Barley drink with pandan, no sugar", "Air barli pandan tanpa gula", "无糖香兰薏米水", "சர்க்கரை இல்லாத பாண்டன் பார்லி பானம்"},
                    new String[] {"BARLEY", "PANDAN", "LIME"}, new double[] {60.0, 3.0, 1.0}, new String[] {"G", "LEAF", "PCS"},
                    new String[][] {
                    {"Rinse the barley and put it in a pot with 1.5 litres of water and the knotted pandan leaves.", "Bring to the boil, then simmer for 45 minutes.", "Drink warm or cool, with a squeeze of lime. No sugar needed - you can eat the soft barley too."},
                    {"Bilas barli dan masukkan ke dalam periuk bersama 1.5 liter air dan daun pandan yang disimpul.", "Biar mendidih, kemudian reneh selama 45 minit.", "Minum suam atau sejuk dengan perahan limau. Tak perlu gula - barli yang lembut boleh dimakan juga."},
                    {"薏米洗净，和1.5升水、打结的香兰叶一起放进锅里。", "煮开后转小火煮45分钟。", "温的或凉的都可以喝，挤一点酸柑汁。不用加糖，软软的薏米也可以吃。"},
                    {"பார்லியைக் கழுவி, 1.5 லிட்டர் தண்ணீர், முடிச்சிட்ட பாண்டன் இலைகளுடன் பாத்திரத்தில் போடுங்கள்.", "கொதித்ததும் 45 நிமிடம் மிதமான தீயில் வேகவிடுங்கள்.", "சூடாகவோ குளிர்ந்தோ, சிறிது எலுமிச்சைச் சாறுடன் குடியுங்கள். சர்க்கரை வேண்டாம்."}},
                    new String[] {"HIGH_FIBRE", "LOW_SUGAR", "LOW_SALT", "SOFT"}),
            new Recipe("BIHUN_SUP", "🍜", "BREAKFAST", 20,
                    new String[] {"Rice vermicelli soup with chicken and greens", "Bihun sup ayam dan sayur", "鸡肉青菜米粉汤", "கோழி கீரை சேமியா சூப்"},
                    new String[] {"RICE_NOODLES", "CHICKEN", "SAWI", "GARLIC", "SPRING_ONION", "PEPPER"}, new double[] {100.0, 150.0, 150.0, 2.0, 1.0, 0.25}, new String[] {"G", "G", "G", "CLOVE", "STALK", "TSP"},
                    new String[][] {
                    {"Soak the rice vermicelli in warm water for 10 minutes, then drain.", "Boil 1 litre of water with the crushed garlic, add thin slices of chicken and cook for 5 minutes.", "Add the vermicelli and the choy sum, and cook for 2 minutes.", "Top with spring onion and pepper. Taste before adding any salt."},
                    {"Rendam bihun dalam air suam selama 10 minit, kemudian toskan.", "Didihkan 1 liter air bersama bawang putih yang diketuk, masukkan hirisan nipis ayam dan masak 5 minit.", "Masukkan bihun dan sawi, masak 2 minit.", "Tabur daun bawang dan lada sulah. Rasa dahulu sebelum tambah garam."},
                    {"米粉用温水泡10分钟，沥干。", "1升水加拍碎的蒜煮开，放入鸡肉薄片煮5分钟。", "加入米粉和菜心，煮2分钟。", "撒上葱花和胡椒粉。先尝味道，再决定要不要加盐。"},
                    {"சேமியாவை வெதுவெதுப்பான நீரில் 10 நிமிடம் ஊறவைத்து வடிகட்டுங்கள்.", "நசுக்கிய பூண்டுடன் 1 லிட்டர் தண்ணீரைக் கொதிக்கவைத்து, மெல்லிய கோழித் துண்டுகளைச் சேர்த்து 5 நிமிடம் வேகவையுங்கள்.", "சேமியாவையும் கீரையையும் சேர்த்து 2 நிமிடம் வேகவையுங்கள்.", "வெங்காயத்தாளும் மிளகுத் தூளும் தூவுங்கள். உப்பு சேர்க்கும் முன் சுவைத்துப் பாருங்கள்."}},
                    new String[] {"SOFT", "PROTEIN", "LOW_SALT", "LOW_SUGAR"}),
            new Recipe("CHAPATI", "🫓", "BREAKFAST", 30,
                    new String[] {"Wholemeal chapati with egg and tomato", "Capati dengan telur dan tomato", "全麦薄饼配番茄炒蛋", "முட்டை தக்காளியுடன் கோதுமைச் சப்பாத்தி"},
                    new String[] {"ATTA", "EGG", "TOMATO", "ONION", "TURMERIC", "OIL"}, new double[] {120.0, 2.0, 1.0, 0.5, 0.25, 1.0}, new String[] {"G", "PCS", "PCS", "PCS", "TSP", "TBSP"},
                    new String[][] {
                    {"Mix the flour with about 80 ml of warm water into a soft dough. Rest it for 10 minutes.", "Divide into 4 balls, roll them thin and cook each on a dry hot pan for 1 minute a side.", "Soften the onion and tomato in the oil with the turmeric, then stir in the beaten eggs until just cooked.", "Serve the egg with the warm chapati. No salt needed in the dough."},
                    {"Gaul tepung dengan kira-kira 80 ml air suam hingga menjadi doh lembut. Rehatkan 10 minit.", "Bahagikan kepada 4 bebola, canai nipis dan masak setiap satu di atas kuali panas tanpa minyak 1 minit setiap belah.", "Tumis bawang besar dan tomato dengan minyak dan kunyit hingga layu, kemudian masukkan telur yang dipukul dan kacau hingga baru masak.", "Hidang telur bersama capati panas. Doh tidak perlu garam."},
                    {"面粉加约80毫升温水揉成软面团，静置10分钟。", "分成4个小球，擀薄，放在不放油的热锅上每面烙1分钟。", "用油加黄姜粉把洋葱和番茄炒软，再倒入打散的鸡蛋，炒到刚熟。", "番茄炒蛋配热薄饼吃。面团不用加盐。"},
                    {"மாவுடன் சுமார் 80 மி.லி வெதுவெதுப்பான நீர் சேர்த்து மென்மையான மாவாகப் பிசையுங்கள். 10 நிமிடம் வையுங்கள்.", "4 உருண்டைகளாகப் பிரித்து மெல்லியதாகத் தேய்த்து, சூடான தோசைக்கல்லில் ஒவ்வொரு பக்கமும் 1 நிமிடம் சுடுங்கள்.", "எண்ணெயில் மஞ்சளுடன் வெங்காயம், தக்காளியை வதக்கி, அடித்த முட்டையைச் சேர்த்து வேகும் வரை கிளறுங்கள்.", "சூடான சப்பாத்தியுடன் முட்டையைப் பரிமாறுங்கள். மாவில் உப்பு தேவையில்லை."}},
                    new String[] {"HIGH_FIBRE", "PROTEIN", "LOW_SALT", "LOW_SUGAR"}),
            new Recipe("CHICKEN_RICE", "🍗", "LUNCH", 50,
                    new String[] {"Steamed chicken rice, lighter", "Nasi ayam stim yang lebih ringan", "清淡海南鸡饭", "இலகுவான ஆவி கோழிச் சாதம்"},
                    new String[] {"CHICKEN", "RICE", "GINGER", "GARLIC", "PANDAN", "CUCUMBER", "SOY_SAUCE"}, new double[] {250.0, 150.0, 4.0, 3.0, 2.0, 0.5, 1.0}, new String[] {"G", "G", "SLICE", "CLOVE", "LEAF", "PCS", "TSP"},
                    new String[][] {
                    {"Put the chicken in a pot with water to cover, the ginger and 1 clove of garlic. Simmer gently for 25 minutes, then leave it in the hot water.", "Fry the rest of the garlic in a pot for a minute, add the washed rice, the pandan and 400 ml of the chicken stock, and cook it in the rice cooker.", "Slice the chicken and take off the skin.", "Serve with sliced cucumber and a little low-salt soy sauce. Keep the chilli sauce small - it is salty."},
                    {"Masukkan ayam ke dalam periuk dengan air hingga tenggelam, halia dan 1 ulas bawang putih. Reneh perlahan selama 25 minit, kemudian biarkan dalam air panas.", "Tumis baki bawang putih dalam periuk selama seminit, masukkan beras yang dibasuh, daun pandan dan 400 ml air rebusan ayam, kemudian masak dalam periuk nasi.", "Hiris ayam dan buang kulitnya.", "Hidang dengan hirisan timun dan sedikit kicap rendah garam. Sos cili sedikit sahaja - ia masin."},
                    {"鸡肉放进锅里，加水盖过，放姜片和1瓣蒜。小火煮25分钟，然后泡在热水里。", "其余的蒜在锅里炒一分钟，加入洗好的米、香兰叶和400毫升鸡汤，用电饭锅煮。", "鸡肉切片，去皮。", "配黄瓜片和少许低盐酱油。辣椒酱少放一点，它很咸。"},
                    {"கோழியை மூழ்கும் அளவு தண்ணீர், இஞ்சி, 1 பல் பூண்டுடன் பாத்திரத்தில் போடுங்கள். 25 நிமிடம் மெதுவாக வேகவைத்து, சூடான நீரிலேயே வையுங்கள்.", "மீதிப் பூண்டை ஒரு நிமிடம் வதக்கி, கழுவிய அரிசி, பாண்டன் இலை, 400 மி.லி கோழிச் சாறு சேர்த்து ரைஸ் குக்கரில் சமையுங்கள்.", "கோழியைத் துண்டுகளாக்கி, தோலை நீக்குங்கள்.", "வெள்ளரித் துண்டுகளுடனும் சிறிது உப்பு குறைந்த சோயா சாஸுடனும் பரிமாறுங்கள். மிளகாய் சாஸ் கொஞ்சம் போதும் - அதில் உப்பு அதிகம்."}},
                    new String[] {"PROTEIN", "LOW_SALT", "LOW_SUGAR"}),
            new Recipe("YONG_TAU_FOO", "🥣", "LUNCH", 30,
                    new String[] {"Yong tau foo in clear soup", "Yong tau foo sup jernih", "清汤酿豆腐", "தெளிவான சூப்பில் யோங் டவ் ஃபூ"},
                    new String[] {"TOFU", "FISH", "BITTER_GOURD", "OKRA", "SAWI", "ANCHOVIES", "GARLIC"}, new double[] {1.0, 150.0, 0.5, 4.0, 150.0, 15.0, 2.0}, new String[] {"PCS", "G", "PCS", "PCS", "G", "G", "CLOVE"},
                    new String[][] {
                    {"Boil the anchovies and garlic in 1.2 litres of water for 15 minutes, then take out the anchovies.", "Chop the fish very finely into a paste. Cut the tofu into squares and the bitter gourd into rings, and split the okra.", "Press a little fish paste into each piece of tofu, bitter gourd and okra.", "Cook them in the soup for 8 minutes, add the choy sum near the end, and serve."},
                    {"Rebus ikan bilis dan bawang putih dalam 1.2 liter air selama 15 minit, kemudian keluarkan ikan bilis.", "Cincang ikan halus-halus hingga menjadi isi. Potong tauhu segi empat, peria berbentuk cincin, dan belah bendi.", "Sumbat sedikit isi ikan ke dalam setiap tauhu, peria dan bendi.", "Masak dalam sup selama 8 minit, masukkan sawi menjelang akhir, dan hidang."},
                    {"江鱼仔和蒜加1.2升水煮15分钟，然后捞出江鱼仔。", "鱼肉剁成细泥。豆腐切方块，苦瓜切圈，羊角豆剖开。", "把少许鱼泥酿进豆腐、苦瓜和羊角豆里。", "放进汤里煮8分钟，快好时加入菜心，即可上桌。"},
                    {"நெத்திலியையும் பூண்டையும் 1.2 லிட்டர் தண்ணீரில் 15 நிமிடம் கொதிக்கவைத்து, நெத்திலியை எடுத்துவிடுங்கள்.", "மீனை நன்றாகப் பொடியாக நறுக்கிப் பசையாக்குங்கள். டோஃபுவைச் சதுரமாகவும், பாகற்காயை வளையங்களாகவும் வெட்டி, வெண்டைக்காயைப் பிளவுங்கள்.", "ஒவ்வொரு டோஃபு, பாகற்காய், வெண்டைக்காயிலும் சிறிது மீன் பசையை அடையுங்கள்.", "சூப்பில் 8 நிமிடம் வேகவைத்து, முடியும் நேரத்தில் கீரையைச் சேர்த்துப் பரிமாறுங்கள்."}},
                    new String[] {"SOFT", "PROTEIN", "LOW_SUGAR", "HEART"}),
            new Recipe("SAYUR_LODEH", "🥘", "LUNCH", 30,
                    new String[] {"Sayur lodeh with tofu, light on coconut", "Sayur lodeh dengan tauhu, santan sedikit", "椰浆杂菜豆腐（少椰浆）", "லேசான தேங்காய்ப்பாலில் டோஃபு சாயுர் லோடே"},
                    new String[] {"CABBAGE", "LONG_BEAN", "CARROT", "TOFU", "COCONUT_MILK", "ONION", "GARLIC", "TURMERIC", "OIL", "BROWN_RICE"}, new double[] {200.0, 100.0, 1.0, 1.0, 100.0, 1.0, 2.0, 0.5, 1.0, 150.0}, new String[] {"G", "G", "PCS", "PCS", "ML", "PCS", "CLOVE", "TSP", "TBSP", "G"},
                    new String[][] {
                    {"Cook the brown rice in the rice cooker.", "Soften the sliced onion and garlic in the oil with the turmeric.", "Add 500 ml of water, the carrot, long beans, cabbage and tofu cubes, and simmer for 10 minutes.", "Stir in the coconut milk and heat gently for 3 minutes - do not let it boil hard. Serve with the rice."},
                    {"Masak beras perang dalam periuk nasi.", "Tumis bawang besar dan bawang putih yang dihiris dengan minyak dan kunyit hingga layu.", "Masukkan 500 ml air, lobak merah, kacang panjang, kubis dan kiub tauhu, kemudian reneh selama 10 minit.", "Masukkan santan dan panaskan perlahan selama 3 minit - jangan biar mendidih kuat. Hidang dengan nasi."},
                    {"用电饭锅煮糙米饭。", "用油加黄姜粉把洋葱丝和蒜炒软。", "加入500毫升水、胡萝卜、长豆、包菜和豆腐块，小火煮10分钟。", "倒入椰浆，小火加热3分钟，不要大滚。配饭吃。"},
                    {"பழுப்பு அரிசியை ரைஸ் குக்கரில் சமையுங்கள்.", "நறுக்கிய வெங்காயம், பூண்டை மஞ்சளுடன் எண்ணெயில் வதக்குங்கள்.", "500 மி.லி தண்ணீர், கேரட், நீளவரை, முட்டைக்கோஸ், டோஃபு துண்டுகளைச் சேர்த்து 10 நிமிடம் வேகவையுங்கள்.", "தேங்காய்ப்பாலைச் சேர்த்து 3 நிமிடம் மெதுவாகச் சூடாக்குங்கள் - பலமாகக் கொதிக்க விடாதீர்கள். சாதத்துடன் பரிமாறுங்கள்."}},
                    new String[] {"HIGH_FIBRE", "PROTEIN", "LOW_SALT", "LOW_SUGAR"}),
            new Recipe("TEMPEH", "🫘", "DINNER", 25,
                    new String[] {"Tempeh with long beans and brown rice", "Tempe tumis kacang panjang dengan nasi perang", "天贝炒长豆配糙米饭", "நீளவரையுடன் டெம்பே, பழுப்பு அரிசிச் சாதம்"},
                    new String[] {"TEMPEH", "LONG_BEAN", "ONION", "GARLIC", "CHILLI", "OIL", "SOY_SAUCE", "BROWN_RICE"}, new double[] {150.0, 150.0, 1.0, 2.0, 1.0, 1.0, 2.0, 150.0}, new String[] {"G", "G", "PCS", "CLOVE", "PCS", "TBSP", "TSP", "G"},
                    new String[][] {
                    {"Cook the brown rice in the rice cooker.", "Cut the tempeh into thin strips and the long beans into short pieces.", "Fry the onion, garlic and chilli in the oil, then add the tempeh and cook for 5 minutes until golden.", "Add the long beans and 3 spoons of water, cover and cook for 4 minutes. Season with the low-salt soy sauce."},
                    {"Masak beras perang dalam periuk nasi.", "Potong tempe jalur nipis dan kacang panjang pendek-pendek.", "Tumis bawang besar, bawang putih dan cili dengan minyak, kemudian masukkan tempe dan masak 5 minit hingga keemasan.", "Masukkan kacang panjang dan 3 sudu air, tutup dan masak 4 minit. Perasakan dengan kicap rendah garam."},
                    {"用电饭锅煮糙米饭。", "天贝切细条，长豆切小段。", "用油爆香洋葱、蒜和辣椒，放入天贝煎5分钟到金黄。", "加入长豆和3勺水，盖上煮4分钟。用低盐酱油调味。"},
                    {"பழுப்பு அரிசியை ரைஸ் குக்கரில் சமையுங்கள்.", "டெம்பேவை மெல்லிய கீற்றுகளாகவும், நீளவரையைச் சிறு துண்டுகளாகவும் வெட்டுங்கள்.", "எண்ணெயில் வெங்காயம், பூண்டு, மிளகாயை வதக்கி, டெம்பேவைச் சேர்த்து 5 நிமிடம் பொன்னிறமாக வறுங்கள்.", "நீளவரை, 3 கரண்டி தண்ணீர் சேர்த்து மூடி 4 நிமிடம் வேகவையுங்கள். உப்பு குறைந்த சோயா சாஸ் சேருங்கள்."}},
                    new String[] {"HIGH_FIBRE", "PROTEIN", "LOW_SUGAR", "HEART"}),
            new Recipe("SAMBAR", "🍛", "DINNER", 40,
                    new String[] {"Vegetable sambar with brown rice", "Sambar sayur dengan nasi perang", "蔬菜参巴配糙米饭", "காய்கறிச் சாம்பார், பழுப்பு அரிசிச் சாதம்"},
                    new String[] {"LENTILS", "OKRA", "CARROT", "TOMATO", "ONION", "TAMARIND", "TURMERIC", "CUMIN", "CURRY_LEAF", "OIL", "BROWN_RICE"}, new double[] {100.0, 6.0, 1.0, 1.0, 1.0, 1.0, 0.5, 0.5, 10.0, 1.0, 150.0}, new String[] {"G", "PCS", "PCS", "PCS", "PCS", "TSP", "TSP", "TSP", "LEAF", "TSP", "G"},
                    new String[][] {
                    {"Cook the brown rice in the rice cooker.", "Boil the lentils with the turmeric in 800 ml of water for 15 minutes, until soft.", "Add the carrot, okra, tomato, onion and tamarind and simmer for 10 minutes.", "Fry the cumin and curry leaves in the oil for a few seconds and pour over the sambar. Serve with the rice."},
                    {"Masak beras perang dalam periuk nasi.", "Rebus kacang dal bersama kunyit dalam 800 ml air selama 15 minit hingga lembut.", "Masukkan lobak merah, bendi, tomato, bawang besar dan asam jawa, kemudian reneh selama 10 minit.", "Tumis jintan putih dan daun kari dengan minyak beberapa saat dan tuang ke atas sambar. Hidang dengan nasi."},
                    {"用电饭锅煮糙米饭。", "扁豆加黄姜粉和800毫升水煮15分钟，直到软烂。", "加入胡萝卜、羊角豆、番茄、洋葱和亚参，小火煮10分钟。", "用油把小茴香和咖哩叶爆香几秒，淋在参巴上。配饭吃。"},
                    {"பழுப்பு அரிசியை ரைஸ் குக்கரில் சமையுங்கள்.", "பருப்பை மஞ்சளுடன் 800 மி.லி தண்ணீரில் 15 நிமிடம் மென்மையாகும் வரை வேகவையுங்கள்.", "கேரட், வெண்டைக்காய், தக்காளி, வெங்காயம், புளி சேர்த்து 10 நிமிடம் கொதிக்க விடுங்கள்.", "எண்ணெயில் சீரகம், கறிவேப்பிலையைச் சில வினாடிகள் தாளித்து சாம்பாரில் ஊற்றுங்கள். சாதத்துடன் பரிமாறுங்கள்."}},
                    new String[] {"HIGH_FIBRE", "PROTEIN", "LOW_SALT", "LOW_SUGAR", "HEART"}),
            new Recipe("BUBUR_LAMBUK", "🍲", "DINNER", 50,
                    new String[] {"Bubur lambuk (spiced chicken porridge)", "Bubur lambuk", "马来香料鸡肉粥", "புபுர் லம்புக் (மசாலாக் கோழிக் கஞ்சி)"},
                    new String[] {"RICE", "CHICKEN", "CARROT", "ONION", "GARLIC", "GINGER", "PEPPER", "CUMIN", "OIL", "SPRING_ONION"}, new double[] {100.0, 150.0, 1.0, 1.0, 2.0, 3.0, 0.5, 0.5, 1.0, 1.0}, new String[] {"G", "G", "PCS", "PCS", "CLOVE", "SLICE", "TSP", "TSP", "TSP", "STALK"},
                    new String[][] {
                    {"Fry the onion, garlic, ginger, pepper and cumin in the oil until they smell good.", "Add the washed rice, small pieces of chicken, diced carrot and 1.5 litres of water.", "Simmer on low heat for 40 minutes, stirring now and then, until soft and thick.", "Top with spring onion. Taste before adding any salt."},
                    {"Tumis bawang besar, bawang putih, halia, lada sulah dan jintan putih dengan minyak hingga naik bau.", "Masukkan beras yang dibasuh, ayam yang dipotong kecil, lobak merah yang didadu dan 1.5 liter air.", "Reneh dengan api perlahan selama 40 minit, kacau sekali-sekala, hingga lembut dan pekat.", "Tabur daun bawang. Rasa dahulu sebelum tambah garam."},
                    {"用油把洋葱、蒜、姜、胡椒粉和小茴香炒香。", "加入洗好的米、鸡肉小块、胡萝卜丁和1.5升水。", "小火熬40分钟，不时搅拌，直到软烂浓稠。", "撒上葱花。先尝味道，再决定要不要加盐。"},
                    {"எண்ணெயில் வெங்காயம், பூண்டு, இஞ்சி, மிளகுத் தூள், சீரகத்தை மணம் வரும் வரை வதக்குங்கள்.", "கழுவிய அரிசி, சிறிய கோழித் துண்டுகள், நறுக்கிய கேரட், 1.5 லிட்டர் தண்ணீர் சேருங்கள்.", "அவ்வப்போது கிளறி, மென்மையாகக் கெட்டியாகும் வரை மிதமான தீயில் 40 நிமிடம் வேகவையுங்கள்.", "வெங்காயத்தாள் தூவுங்கள். உப்பு சேர்க்கும் முன் சுவைத்துப் பாருங்கள்."}},
                    new String[] {"SOFT", "PROTEIN", "LOW_SALT", "LOW_SUGAR"}),
            new Recipe("JAGUNG", "🌽", "SNACK", 20,
                    new String[] {"Boiled sweet corn", "Jagung rebus", "水煮玉米", "வேகவைத்த சோளம்"},
                    new String[] {"CORN", "PANDAN"}, new double[] {2.0, 1.0}, new String[] {"PCS", "LEAF"},
                    new String[][] {
                    {"Peel the husks off the corn and rinse it.", "Boil in a pot of water with the knotted pandan leaf for 15 minutes.", "Eat warm. No butter or salt needed - fresh corn is sweet. Cut the kernels off the cob if chewing is hard."},
                    {"Kupas kulit jagung dan bilas.", "Rebus dalam periuk air bersama daun pandan yang disimpul selama 15 minit.", "Makan semasa suam. Tak perlu mentega atau garam - jagung segar memang manis. Potong biji jagung dari tongkolnya jika susah mengunyah."},
                    {"剥去玉米叶，洗净。", "加打结的香兰叶，用一锅水煮15分钟。", "趁温热吃。不用牛油也不用盐，新鲜玉米本身就甜。如果咀嚼困难，可以把玉米粒切下来吃。"},
                    {"சோளத்தின் தோலை உரித்துக் கழுவுங்கள்.", "முடிச்சிட்ட பாண்டன் இலையுடன் ஒரு பாத்திரத் தண்ணீரில் 15 நிமிடம் வேகவையுங்கள்.", "சூடாகச் சாப்பிடுங்கள். வெண்ணெயோ உப்போ தேவையில்லை - புதிய சோளம் இனிப்பானது. மெல்லுவது கடினமானால் சோள மணிகளைக் கதிரிலிருந்து வெட்டி எடுங்கள்."}},
                    new String[] {"HIGH_FIBRE", "LOW_SALT", "HEART"})
    };

    private RecipeBook() {
    }

    public static int size() {
        return ALL.length;
    }

    public static Recipe get(int i) {
        return ALL[i];
    }

    public static Recipe byKey(String key) {
        for (int i = 0; i < ALL.length; i++) {
            if (ALL[i].getKey().equals(key)) {
                return ALL[i];
            }
        }
        return null;
    }
}
