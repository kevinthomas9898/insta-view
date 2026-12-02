import { SupportedLang } from './languages';
import type { LocalizedCardItem, LocalizedFaqItem } from './translations';
import { EXTRA_NATIVE_BLOCKS } from './native-blocks-extra';

export interface NativeBlocks {
  labels: {
    watchlist: string;
    vault: string;
    paste: string;
    recent: string;
    clearAll: string;
    top50Title: string;
    top50Sub: string;
    top50Badge: string;
    explore: string;
    collapse: string;
  };
  featuresList: LocalizedCardItem[];
  stepsList: LocalizedCardItem[];
  mediaDescs: string[];
  faqsList: LocalizedFaqItem[];
}

export const NATIVE_BLOCKS: Partial<Record<SupportedLang, NativeBlocks>> = {
  ...EXTRA_NATIVE_BLOCKS,
  fr: {
    labels: {
      watchlist: 'Favoris',
      vault: 'Coffre',
      paste: 'Coller',
      recent: 'Récents :',
      clearAll: 'Tout effacer',
      top50Title: 'Top 50 des comptes les plus vus',
      top50Sub: 'Regardez les stories, à la une et reels des créateurs populaires en 1 clic',
      top50Badge: 'Accès 1 clic',
      explore: 'Explorer',
      collapse: 'Réduire',
    },
    featuresList: [
      { title: '100% Anonyme', description: 'Regardez les stories en toute discrétion. Le créateur ne verra jamais votre nom dans la liste des vues.' },
      { title: 'Coffre-fort Hors Ligne', description: 'Enregistrez les stories de 24h localement sur votre appareil pour les revoir même après expiration.' },
      { title: 'Liste de Suivi Secrète', description: 'Épinglez vos profils favoris localement pour y accéder en un clic sans suivi serveur.' },
      { title: 'Aucune Connexion Requise', description: 'Ne risquez jamais votre compte Instagram. Aucun mot de passe ni extension nécessaires.' },
      { title: 'Téléchargements HD Originaux', description: 'Enregistrez photos, reels et stories en haute résolution (MP4 1080p et JPG) sans filigrane.' },
      { title: 'Tous Appareils & Navigateurs', description: 'Optimisé pour iPhone (Safari), Android (Chrome), Mac, Windows et Linux sans application à installer.' },
    ],
    stepsList: [
      { title: 'Entrez le nom d’utilisateur', description: 'Saisissez un pseudo Instagram public (ex. cristiano) ou collez le lien du profil.' },
      { title: 'Choisissez Stories ou Reels', description: 'Parcourez les stories 24h, à la une, publications et reels en plein écran.' },
      { title: 'Regardez & Téléchargez en HD', description: 'Visionnez sans coupure et enregistrez les fichiers en qualité originale.' },
    ],
    mediaDescs: [
      'Regardez les stories éphémères 24h en photo ou vidéo sans apparaître dans les vues.',
      'Accédez aux albums à la une archivés avec leurs couvertures et vidéos d’origine.',
      'Regardez les Reels en plein écran avec le son et téléchargez en MP4 HD.',
      'Parcourez les publications, légendes complètes et carrousels multi-photos.',
      'Transcrivez la voix des Reels en texte et exportez les sous-titres .SRT gratuitement.',
      'Agrandissez et téléchargez la photo de profil 1080p pour comptes publics et privés.',
    ],
    faqsList: [
      {
        question: 'Le propriétaire du compte peut-il voir que j’ai regardé sa story ?',
        answer: 'Non. InstaView récupère les médias publics via des serveurs intermédiaires sans connexion Instagram. Votre nom n’apparaît jamais dans la liste des vues.',
      },
      {
        question: 'Faut-il un compte Instagram pour utiliser InstaView ?',
        answer: 'Non, aucune inscription ni connexion n’est demandée. Entrez simplement le nom d’utilisateur public.',
      },
      {
        question: 'Peut-on voir les stories d’un compte privé ?',
        answer: 'Non, les stories et publications privées restent protégées par Instagram. En revanche, la photo de profil en HD (DP) reste accessible.',
      },
      {
        question: 'Comment télécharger des stories ou reels en qualité HD ?',
        answer: 'Recherchez le compte, ouvrez l’onglet Stories, Highlights ou Reels puis cliquez sur Télécharger pour enregistrer en MP4 ou JPG.',
      },
      {
        question: 'InstaView fonctionne-t-il sur iPhone, Android et PC ?',
        answer: 'Oui, il fonctionne directement dans tous les navigateurs modernes sur iOS, Android, macOS et Windows sans rien installer.',
      },
    ],
  },
  de: {
    labels: {
      watchlist: 'Merkliste',
      vault: 'Tresor',
      paste: 'Einfügen',
      recent: 'Zuletzt:',
      clearAll: 'Alle löschen',
      top50Title: 'Top 50 meistgesehene Profile',
      top50Sub: 'Stories, Highlights & Reels bekannter Creator mit 1 Klick anonym ansehen',
      top50Badge: '1-Klick-Start',
      explore: 'Öffnen',
      collapse: 'Einklappen',
    },
    featuresList: [
      { title: '100% Anonym', description: 'Stories unsichtbar ansehen: Dein Name erscheint niemals in der Gesehen-Liste des Erstellers.' },
      { title: 'Offline Story-Tresor', description: 'Speichere 24h-Stories dauerhaft lokal im Browser-Tresor und schaue sie auch nach Ablauf wieder an.' },
      { title: 'Geheime Merkliste', description: 'Merke dir Lieblingsprofile lokal für den 1-Klick-Zugriff ganz ohne Server-Tracking.' },
      { title: 'Kein Login nötig', description: 'Kein Instagram-Konto, Passwort oder App-Download erforderlich. Alle öffentlichen Profile frei nutzbar.' },
      { title: 'Originale HD-Downloads', description: 'Lade Fotos, Reels und Story-Highlights verlustfrei als 1080p MP4 oder JPG ohne Wasserzeichen.' },
      { title: 'Alle Geräte & Systeme', description: 'Läuft blitzschnell auf iPhone, Android, Windows, Mac und Linux direkt im Browser.' },
    ],
    stepsList: [
      { title: 'Benutzernamen eingeben', description: 'Öffentlichen Instagram-Namen (z. B. cristiano) oder Profillink in die Suche eingeben.' },
      { title: 'Stories oder Highlights wählen', description: 'Zwischen 24h-Stories, dauerhaften Highlights, Beiträgen und Reels wechseln.' },
      { title: 'Anonym ansehen & in HD laden', description: 'Videos flüssig abspielen und per Klick in Originalauflösung speichern.' },
    ],
    mediaDescs: [
      '24-Stunden-Stories aus Fotos und Videos ansehen, ohne in der Zuschauerliste aufzutauchen.',
      'Alle angepinnten Highlight-Alben dauerhaft über das 24h-Limit hinaus abrufen und laden.',
      'Reels im Vollbild mit Originalton streamen und direkt als HD-MP4 herunterladen.',
      'Öffentliche Feed-Beiträge, Texte und mehrteilige Karussell-Alben komplett durchblättern.',
      'Gesprochene Reels-Texte per KI transkribieren und als .SRT-Untertitel exportieren.',
      'Profilbilder öffentlicher und privater Konten in voller 1080p-Auflösung ansehen.',
    ],
    faqsList: [
      {
        question: 'Sieht der Account-Inhaber, dass ich seine Story oder Highlights angesehen habe?',
        answer: 'Nein. InstaView lädt öffentliche Medien über anonyme Proxy-Server ohne Instagram-Login. Du tauchst niemals in der Zuschauerliste auf.',
      },
      {
        question: 'Brauche ich ein Instagram-Konto oder einen Login?',
        answer: 'Nein. Eine Registrierung oder Anmeldung ist nicht erforderlich.',
      },
      {
        question: 'Kann man private Instagram-Accounts ansehen?',
        answer: 'Private Stories und Posts sind durch Instagram geschützt. Das Profilbild (DP) lässt sich dennoch in voller 1080p-Auflösung laden.',
      },
      {
        question: 'Wie lade ich Instagram Highlights und Stories in HD herunter?',
        answer: 'Gib den Benutzernamen ein, öffne den Tab „Highlights“ oder „Stories“ und klicke auf Download.',
      },
      {
        question: 'Funktioniert der Viewer auf iPhone, Android und PC?',
        answer: 'Ja, InstaView funktioniert direkt im Browser auf iOS, Android, macOS und Windows.',
      },
    ],
  },
  pt: {
    labels: {
      watchlist: 'Favoritos',
      vault: 'Cofre',
      paste: 'Colar',
      recent: 'Recentes:',
      clearAll: 'Limpar tudo',
      top50Title: 'Top 50 perfis mais vistos',
      top50Sub: 'Veja stories, destaques e reels dos principais criadores com 1 clique',
      top50Badge: '1 Clique',
      explore: 'Explorar',
      collapse: 'Recolher',
    },
    featuresList: [
      { title: '100% Anônimo', description: 'Assista stories em modo oculto sem nunca aparecer na lista de visualizações.' },
      { title: 'Cofre Offline de Stories', description: 'Salve stories de 24h no cofre local do seu navegador para assistir mesmo após expirarem.' },
      { title: 'Lista Secreta', description: 'Salve perfis favoritos localmente no seu dispositivo sem rastreamento em servidor.' },
      { title: 'Sem Login ou Conta', description: 'Nunca arrisque sua conta. Não pedimos senha nem aplicativos de terceiros.' },
      { title: 'Downloads em HD Original', description: 'Baixe fotos, reels e destaques em MP4 1080p e JPG sem marca d’água.' },
      { title: 'Todos os Dispositivos', description: 'Funciona perfeitamente no iPhone, Android, Windows, Mac e Linux direto do navegador.' },
    ],
    stepsList: [
      { title: 'Digite o usuário', description: 'Informe qualquer @ público (ex.: cristiano) ou cole o link do perfil.' },
      { title: 'Escolha Stories ou Reels', description: 'Alterne entre Stories de 24h, Destaques, Posts e Reels com visualização em tela cheia.' },
      { title: 'Assista e baixe em HD', description: 'Veja sem travamentos e clique em Baixar para salvar em qualidade original.' },
    ],
    mediaDescs: [
      'Assista fotos e vídeos de stories de 24 horas sem aparecer nas visualizações.',
      'Acesse álbuns permanentes de destaques com capas originais em alta resolução.',
      'Veja Reels em tela cheia com áudio completo e baixe MP4 sem marca d’água.',
      'Explore posts do feed, legendas e carrosséis com várias fotos sem fazer login.',
      'Transcreva áudio de Reels em texto e baixe legendas .SRT com IA grátis.',
      'Amplie e baixe fotos de perfil em 1080p HD para contas públicas e privadas.',
    ],
    faqsList: [
      {
        question: 'A pessoa sabe se eu ver o story dela pelo InstaView?',
        answer: 'Não. Nossos servidores buscam apenas a mídia pública sem vincular sua conta do Instagram. Seu nome nunca aparece nas visualizações.',
      },
      {
        question: 'Preciso fazer login no Instagram?',
        answer: 'Não é necessário conta, senha ou aplicativo. Basta digitar o nome de usuário público.',
      },
      {
        question: 'É possível ver contas privadas?',
        answer: 'Stories e posts privados não são acessíveis, mas você ainda pode ampliar e baixar a foto de perfil (DP) em alta definição.',
      },
      {
        question: 'Como baixar stories, destaques e reels em HD?',
        answer: 'Pesquise o usuário, escolha a aba desejada e clique no botão de download para salvar o arquivo original.',
      },
    ],
  },
  es: {
    labels: {
      watchlist: 'Favoritos',
      vault: 'Bóveda',
      paste: 'Pegar',
      recent: 'Recientes:',
      clearAll: 'Borrar todo',
      top50Title: 'Top 50 cuentas más vistas',
      top50Sub: 'Mira historias, destacados y reels populares con 1 clic de forma anónima',
      top50Badge: '1 Clic',
      explore: 'Explorar',
      collapse: 'Cerrar',
    },
    featuresList: [
      { title: '100% Anónimo', description: 'Mira historias sin que tu nombre aparezca jamás en la lista de vistos.' },
      { title: 'Bóveda Offline', description: 'Guarda historias de 24 horas localmente en tu navegador para verlas después de que expiren.' },
      { title: 'Lista Secreta', description: 'Guarda tus cuentas favoritas en tu dispositivo sin rastreo en servidores.' },
      { title: 'Sin Iniciar Sesión', description: 'No arriesgues tu cuenta ni ingreses contraseñas. Acceso directo a perfiles públicos.' },
      { title: 'Descargas HD Originales', description: 'Guarda fotos, reels y destacados en MP4 1080p y JPG sin marcas de agua.' },
      { title: 'Todos los Dispositivos', description: 'Compatible con iPhone, Android, Mac, Windows y Linux desde cualquier navegador.' },
    ],
    stepsList: [
      { title: 'Escribe el usuario', description: 'Introduce el nombre de usuario público (ej. cristiano) o pega el enlace.' },
      { title: 'Elige Historias o Reels', description: 'Navega por historias de 24h, destacados, publicaciones y reels.' },
      { title: 'Mira y descarga en HD', description: 'Reproduce al instante y guarda archivos en resolución original.' },
    ],
    mediaDescs: [
      'Mira fotos y videos de historias de 24 horas sin dejar rastro en los vistos.',
      'Accede a álbumes de historias destacadas permanentes y descárgalos en HD.',
      'Mira Reels con audio original en pantalla completa y descárgalos en MP4.',
      'Explora publicaciones del feed, descripciones y carruseles completos.',
      'Transcribe videos Reels a texto y exporta subtítulos .SRT gratis con IA.',
      'Amplía y descarga fotos de perfil 1080p HD para cuentas públicas y privadas.',
    ],
    faqsList: [
      {
        question: '¿El dueño de la cuenta sabrá si vi su historia?',
        answer: 'No. InstaView carga el contenido público mediante servidores proxy sin cuenta ni registro, así que nunca apareces en la lista de vistos.',
      },
      {
        question: '¿Necesito cuenta de Instagram para usarlo?',
        answer: 'No, es 100% gratuito y no requiere inicio de sesión ni instalar aplicaciones.',
      },
      {
        question: '¿Funciona con cuentas privadas?',
        answer: 'Las historias y publicaciones privadas están protegidas por Instagram, pero puedes ver y descargar la foto de perfil en HD 1080p.',
      },
    ],
  },
  tr: {
    labels: {
      watchlist: 'Takip Listesi',
      vault: 'Kasa',
      paste: 'Yapıştır',
      recent: 'Son Aramalar:',
      clearAll: 'Temizle',
      top50Title: 'En Çok İzlenen İlk 50 Hesap',
      top50Sub: 'Popüler hesapların hikayelerini, öne çıkanlarını ve reels videolarını tek tıkla gizlice izleyin',
      top50Badge: 'Tek Tık',
      explore: 'Aç',
      collapse: 'Kapat',
    },
    featuresList: [
      { title: '%100 Gizli İzleme', description: 'Hikayeleri izlerken adınız asla görüntüleyenler listesinde görünmez.' },
      { title: 'Çevrimdışı Hikaye Kasası', description: '24 saatlik hikayeleri cihazınıza kaydedin ve süresi dolduktan sonra bile izleyin.' },
      { title: 'Gizli Takip Listesi', description: 'Favori profilleri yalnızca tarayıcınızda saklayın; sunucuya hiçbir veri gitmez.' },
      { title: 'Giriş Gerektirmez', description: 'Instagram hesabınız veya şifreniz gerekmez; hesabınızı riske atmazsınız.' },
      { title: 'Orijinal HD İndirme', description: 'Fotoğraf, reels ve hikayeleri filigransız 1080p MP4 veya JPG olarak kaydedin.' },
      { title: 'Tüm Cihazlarla Uyumlu', description: 'iPhone, Android, Windows ve Mac tarayıcılarında uygulama kurmadan çalışır.' },
    ],
    stepsList: [
      { title: 'Kullanıcı adını yazın', description: 'Herkese açık Instagram kullanıcı adını veya profil linkini arama kutusuna girin.' },
      { title: 'Hikaye veya Reels seçin', description: '24 saatlik hikayeler, öne çıkanlar, gönderiler ve reels sekmeleri arasında geçiş yapın.' },
      { title: 'İzleyin ve HD indirin', description: 'Videoları takılmadan izleyin ve tek tıkla orijinal kalitede cihazınıza indirin.' },
    ],
    mediaDescs: [
      '24 saatte silinen fotoğraf ve video hikayeleri iz bırakmadan izleyin.',
      'Sabitlenmiş öne çıkan albümlere ve eski hikayelere HD kalitede erişin.',
      'Reels videolarını orijinal sesiyle tam ekran izleyin ve MP4 olarak indirin.',
      'Herkese açık gönderileri, açıklamaları ve çoklu albümleri girişsiz gezin.',
      'Reels konuşmalarını yapay zeka ile metne çevirin ve .SRT altyazı indirin.',
      'Açık ve gizli hesapların tam boyutlu 1080p profil fotoğrafını (PP) indirin.',
    ],
    faqsList: [
      {
        question: 'Hikayesini gizlice izlediğimi hesap sahibi anlayabilir mi?',
        answer: 'Hayır. InstaView, Instagram hesabınız olmadan herkese açık medyayı ara sunuculardan çeker; görüldü listesinde asla çıkmazsınız.',
      },
      {
        question: 'Kullanmak için giriş yapmam gerekir mi?',
        answer: 'Hayır, hesap açmanıza veya şifre girmenize gerek yoktur.',
      },
      {
        question: 'Gizli hesapların hikayeleri görüntülenebilir mi?',
        answer: 'Gizli hesapların gönderi ve hikayeleri Instagram tarafından kilitlidir; ancak tam boyutlu 1080p profil fotoğrafını indirebilirsiniz.',
      },
    ],
  },
  id: {
    labels: {
      watchlist: 'Daftar Pantau',
      vault: 'Brankas',
      paste: 'Tempel',
      recent: 'Terakhir:',
      clearAll: 'Hapus semua',
      top50Title: '50 Akun Paling Banyak Dilihat',
      top50Sub: 'Tonton story, sorotan & reels kreator populer secara anonim dengan 1 klik',
      top50Badge: '1 Klik',
      explore: 'Lihat',
      collapse: 'Tutup',
    },
    featuresList: [
      { title: '100% Anonim', description: 'Tonton story diam-diam tanpa nama Anda pernah muncul di daftar penonton.' },
      { title: 'Brankas Story Offline', description: 'Simpan story 24 jam secara lokal di browser agar tetap bisa diputar setelah kedaluwarsa.' },
      { title: 'Daftar Pantau Rahasia', description: 'Tandai profil favorit secara lokal tanpa pelacakan akun atau server.' },
      { title: 'Tanpa Login Akun', description: 'Tidak perlu login Instagram atau memasang aplikasi tambahan.' },
      { title: 'Unduhan HD Asli', description: 'Simpan foto, reels, dan sorotan dalam format MP4 1080p & JPG tanpa watermark.' },
      { title: 'Semua Perangkat', description: 'Berjalan lancar di iPhone, Android, Windows, dan Mac langsung dari browser.' },
    ],
    stepsList: [
      { title: 'Masukkan Username', description: 'Ketik username Instagram publik atau tempel tautan profil di kotak pencarian.' },
      { title: 'Pilih Story atau Reels', description: 'Jelajahi story 24 jam, sorotan permanen, postingan, dan reels.' },
      { title: 'Tonton & Unduh HD', description: 'Putar video dengan lancar lalu unduh file berkualitas asli ke perangkat Anda.' },
    ],
    mediaDescs: [
      'Tonton foto dan video story 24 jam tanpa terlihat oleh pemilik akun.',
      'Buka album sorotan permanen melewati batas 24 jam dan unduh dalam HD.',
      'Putar video Reels dengan suara asli dan unduh MP4 tanpa watermark.',
      'Jelajahi postingan feed, caption, dan slide carousel tanpa login.',
      'Ubah suara video Reels menjadi teks & subtitle .SRT otomatis gratis.',
      'Perbesar dan unduh foto profil 1080p HD untuk akun publik maupun privat.',
    ],
    faqsList: [
      {
        question: 'Apakah pemilik akun tahu jika saya menonton story lewat InstaView?',
        answer: 'Tidak. Kami mengambil media publik tanpa akun Instagram sehingga nama Anda tidak tercatat di daftar penonton.',
      },
      {
        question: 'Apakah perlu login atau membuat akun?',
        answer: 'Tidak perlu login, kata sandi, atau aplikasi tambahan apa pun.',
      },
      {
        question: 'Bisakah melihat akun Instagram privat?',
        answer: 'Story dan postingan akun privat dikunci oleh Instagram, namun foto profil (DP) ukuran penuh 1080p tetap dapat dilihat dan diunduh.',
      },
    ],
  },
  hi: {
    labels: {
      watchlist: 'वॉचलिस्ट',
      vault: 'वॉल्ट',
      paste: 'पेस्ट करें',
      recent: 'हाल की खोज:',
      clearAll: 'सभी हटाएं',
      top50Title: 'शीर्ष 50 सबसे ज़्यादा देखे जाने वाले अकाउंट्स',
      top50Sub: 'लोकप्रिय क्रिएटर्स की स्टोरीज़, हाइलाइट्स और रील्स 1 क्लिक में चुपके से देखें',
      top50Badge: '1-क्लिक',
      explore: 'देखें',
      collapse: 'बंद करें',
    },
    featuresList: [
      { title: '100% गुप्त व्यूइंग', description: 'बिना व्यू लिस्ट में नाम आए चुपके से इंस्टाग्राम स्टोरीज़ देखें।' },
      { title: 'ऑफ़लाइन स्टोरी वॉल्ट', description: '24 घंटे वाली स्टोरीज़ को डिवाइस पर सेव करें ताकि एक्सपायर होने के बाद भी देख सकें।' },
      { title: 'सीक्रेट वॉचलिस्ट', description: 'पसंदीदा प्रोफ़ाइल्स को बिना लॉगिन अपने ब्राउज़र में बुकमार्क करें।' },
      { title: 'लॉगिन की ज़रूरत नहीं', description: 'न अकाउंट चाहिए न पासवर्ड—पूरी तरह मुफ़्त और सुरक्षित।' },
      { title: 'ओरिजिनल HD डाउनलोड', description: 'फ़ोटो, रील्स और स्टोरीज़ को बिना वॉटरमार्क 1080p MP4 और JPG में सेव करें।' },
      { title: 'हर डिवाइस पर काम करे', description: 'iPhone, Android, Windows और Mac के हर ब्राउज़र पर तेज़ चलता है।' },
    ],
    stepsList: [
      { title: 'यूज़रनेम दर्ज करें', description: 'किसी भी पब्लिक इंस्टाग्राम अकाउंट का नाम या प्रोफ़ाइल लिंक डालें।' },
      { title: 'स्टोरीज़ या रील्स चुनें', description: '24-घंटे की स्टोरीज़, हाइलाइट्स, पोस्ट्स और रील्स टैब ब्राउज़ करें।' },
      { title: 'देखें और HD में सेव करें', description: 'बिना रुकावट वीडियो देखें और 1 क्लिक में ओरिजिनल फाइल डाउनलोड करें।' },
    ],
    mediaDescs: [
      '24 घंटे में गायब होने वाली फ़ोटो और वीडियो स्टोरीज़ बिना नाम दिखे देखें।',
      'प्रोफ़ाइल के स्थायी हाइलाइट्स एल्बम और पुरानी स्टोरीज़ HD में डाउनलोड करें।',
      'फुल स्क्रीन रील्स असली ऑडियो के साथ देखें और बिना वॉटरमार्क MP4 सेव करें।',
      'कैप्शन और मल्टी-फ़ोटो कैरोसेल के साथ पब्लिक पोस्ट्स आसानी से देखें।',
      'AI से रील्स का हिंदी/Hinglish/अंग्रेज़ी ट्रांसक्रिप्ट और .SRT सबटाइटल निकालें।',
      'पब्लिक और प्राइवेट दोनों अकाउंट्स की फुल 1080p HD प्रोफ़ाइल फ़ोटो (DP) देखें।',
    ],
    faqsList: [
      {
        question: 'क्या स्टोरी देखने पर सामने वाले को पता चलेगा?',
        answer: 'नहीं। बिना इंस्टाग्राम लॉगिन के सर्वर मीडिया लाता है, इसलिए व्यू लिस्ट में आपका नाम कभी नहीं आता।',
      },
      {
        question: 'क्या प्राइवेट अकाउंट की डीपी या स्टोरी दिख सकती है?',
        answer: 'प्राइवेट अकाउंट की स्टोरीज़ लॉक रहती हैं, लेकिन आप उनकी फुल 1080p HD प्रोफ़ाइल फ़ोटो (DP) देख और डाउनलोड कर सकते हैं।',
      },
    ],
  },
  ru: {
    labels: {
      watchlist: 'Закладки',
      vault: 'Сейф',
      paste: 'Вставить',
      recent: 'Недавние:',
      clearAll: 'Очистить',
      top50Title: 'Топ-50 популярных аккаунтов',
      top50Sub: 'Анонимный просмотр сторис, актуального и рилс в 1 клик',
      top50Badge: '1 клик',
      explore: 'Открыть',
      collapse: 'Свернуть',
    },
    featuresList: [
      { title: '100% Анонимно', description: 'Смотрите сторис инкогнито — ваше имя никогда не появится в списке просмотров.' },
      { title: 'Офлайн-сейф сторис', description: 'Сохраняйте 24-часовые истории локально в браузере навсегда.' },
      { title: 'Секретный список', description: 'Закрепляйте нужные профили локально на устройстве без отслеживания.' },
      { title: 'Без входа в аккаунт', description: 'Не нужен логин, пароль или установка сторонних приложений.' },
      { title: 'Оригинальное HD качество', description: 'Скачивайте фото, рилс и актуальное в 1080p MP4 без водяных знаков.' },
      { title: 'На всех устройствах', description: 'Работает на iPhone, Android, macOS, Windows и Linux прямо в браузере.' },
    ],
    stepsList: [
      { title: 'Введите имя пользователя', description: 'Укажите публичный никнейм (например, cristiano) или ссылку на профиль.' },
      { title: 'Выберите Сторис или Рилс', description: 'Переключайтесь между сторис 24ч, актуальным, постами и рилс.' },
      { title: 'Смотрите и качайте в HD', description: 'Воспроизводите видео без задержек и сохраняйте в оригинальном качестве.' },
    ],
    mediaDescs: [
      'Просматривайте 24-часовые фото и видео сторис без следов в статистике автора.',
      'Открывайте сохранённые альбомы «Актуальное» и скачивайте слайды в HD.',
      'Смотрите Reels со звуком на весь экран и скачивайте MP4 без водяных знаков.',
      'Изучайте публикации, описания и многослайдовые карусели без авторизации.',
      'Распознавайте речь из Reels в текст и экспортируйте субтитры .SRT бесплатно.',
      'Увеличивайте и скачивайте аватарки 1080p HD для открытых и закрытых профилей.',
    ],
    faqsList: [
      {
        question: 'Узнает ли владелец профиля, что я смотрел его сторис?',
        answer: 'Нет. InstaView загружает публичный контент через прокси без вашей учётной записи, поэтому вы не отображаетесь в списке просмотров.',
      },
      {
        question: 'Можно ли смотреть закрытые аккаунты?',
        answer: 'Сторис и публикации закрытых аккаунтов недоступны, но вы можете скачать полноразмерный аватар 1080p.',
      },
    ],
  },
  it: {
    labels: {
      watchlist: 'Preferiti',
      vault: 'Archivio',
      paste: 'Incolla',
      recent: 'Recenti:',
      clearAll: 'Cancella tutto',
      top50Title: 'Top 50 profili più visti',
      top50Sub: 'Guarda storie, in evidenza e reel dei creator popolari in 1 clic',
      top50Badge: '1 Clic',
      explore: 'Esplora',
      collapse: 'Chiudi',
    },
    featuresList: [
      { title: '100% Anonimo', description: 'Guarda le storie in incognito senza mai comparire nell’elenco visualizzazioni.' },
      { title: 'Archivio Storie Offline', description: 'Salva le storie di 24 ore nel browser per rivederle anche dopo la scadenza.' },
      { title: 'Lista Segreta', description: 'Salva i profili preferiti localmente senza tracciamento sui server.' },
      { title: 'Nessun Login Richiesto', description: 'Nessun account o password necessaria. Massima sicurezza su profili pubblici.' },
      { title: 'Download HD Originali', description: 'Scarica foto, reel e contenuti in evidenza in MP4 1080p e JPG senza watermark.' },
      { title: 'Tutti i Dispositivi', description: 'Funziona su iPhone, Android, Mac, Windows e Linux direttamente dal browser.' },
    ],
    stepsList: [
      { title: 'Inserisci il nome utente', description: 'Digita un profilo pubblico Instagram (es. cristiano) o incolla il link.' },
      { title: 'Scegli Storie o Reel', description: 'Esplora storie 24h, contenuti in evidenza, post e reel a schermo intero.' },
      { title: 'Guarda e scarica in HD', description: 'Riproduci senza attese e scarica i file alla risoluzione originale.' },
    ],
    mediaDescs: [
      'Guarda foto e video delle storie di 24 ore senza lasciare tracce nelle visualizzazioni.',
      'Accedi agli album in evidenza permanenti e scarica foto e video in HD.',
      'Guarda i Reel con audio completo e scarica video MP4 senza filigrana.',
      'Sfoglia post del feed, didascalie e caroselli multi-immagine senza accesso.',
      'Trascrivi l’audio dei Reel in testo ed esporta sottotitoli .SRT gratis.',
      'Ingrandisci e scarica foto profilo 1080p HD per profili pubblici e privati.',
    ],
    faqsList: [
      {
        question: 'L’utente vedrà che ho guardato la sua storia?',
        answer: 'No. InstaView recupera i contenuti pubblici tramite proxy senza il tuo account, quindi non comparirai mai tra le visualizzazioni.',
      },
      {
        question: 'Funziona per gli account privati?',
        answer: 'Storie e post privati sono protetti da Instagram, ma puoi comunque visualizzare e scaricare la foto profilo in HD 1080p.',
      },
    ],
  },
};
