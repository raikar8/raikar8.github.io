// Resume data for /resume. Edit here; the page renders from this file.
// Contact details (phone, email) are deliberately not published.

export const resume = {
  name: "Aditya Raikar",
  role: "Senior Audio Engineer — Audio AI",
  org: "Cerence AI",
  location: "Pune, India",
  interests: [
    "DNN-based speech enhancement",
    "Robust multilingual ASR in noise & reverberation",
    "Acoustic model adaptation (multi-task & embeddings)",
    "Voice activity detection",
    "Speaker diarization",
  ],

  experience: [
    {
      role: "Senior Audio Engineer — Audio AI",
      org: "Cerence AI",
      place: "Pune, India",
      period: "Jul 2024 — Present",
      current: true,
      points: [
        "Develop and integrate real-time speech AI models, and tune in-car hands-free telephony and voice-recognition chains to ITU-T requirements using Cerence's Speech Signal Enhancement (SSE) AI module: AEC, residual echo suppression, noise suppression, equalization, AGC and gain control.",
        "Translate customer requirements for hands-free calls, wake-up word / barge-in and voice recognition into tuned systems that meet them.",
        "Own customers across India, South Korea and Japan, working with Tier-1 suppliers (Harman, Aptiv, LG, Bosch) and OEMs (Maruti Suzuki, Tata, Mahindra, Toyota, Hyundai-Kia).",
        "Research: a novel joint noise reduction and bandwidth extension model for narrowband, wideband and super-wideband speech — lightweight architectures on complex spectrograms under strict latency and memory budgets.",
      ],
      tags: ["AEC", "Noise suppression", "ITU-T tuning", "Bandwidth extension"],
    },
    {
      role: "Senior Engineer — Speech Cloud India",
      org: "Mercedes-Benz Research and Development India",
      place: "Bangalore, India",
      period: "Apr 2023 — Jul 2024",
      points: [
        "Conceived and prototyped voice UX concepts for the Mercedes in-car voice assistant, including a voice-driven quiz game and an LLM-integrated quiz system for natural dialogue.",
        "Built a near-production voice interaction for the quiz using the OpenAI API as the base LLM, LangChain for the quiz flow, and RAG to keep responses grounded.",
        "Worked on voice authentication and spoof-detection concepts for secure in-vehicle interaction.",
        "Co-inventor on a patent using UWB sensors to prioritize and schedule notifications based on in-cabin activity.",
      ],
      tags: ["Voice UX", "LLM", "RAG", "Anti-spoofing"],
    },
    {
      role: "AI Engineer",
      org: "Uniphore Software Solutions",
      place: "Bangalore, India",
      period: "Jun 2022 — Mar 2023",
      points: [
        "Designed production-ready offline and online voice activity detection and speech/music detection for call-center audio with Kaldi and pyannote, focused on noise robustness.",
        "Evaluated end-to-end ASR frameworks (NVIDIA NeMo, k2 icefall, Whisper) and fine-tuned speaker diarization for single-channel call-center conversations.",
      ],
      tags: ["VAD", "Diarization", "ASR evaluation"],
    },
    {
      role: "Systems Engineer",
      org: "TCS Research and Innovation",
      place: "Mumbai, India",
      period: "Nov 2019 — May 2022",
      points: [
        "Researched robust ASR and acoustic modeling in adverse acoustic conditions, including how microphone-position error changes RIRs and affects speech intelligibility and quality.",
        "Developed speaker and room normalization with neural embeddings and x-vectors for multi-condition acoustic model adaptation, improving robustness to noise and reverberation.",
        "Studied the impact of speech codecs on anti-spoofing performance.",
      ],
      tags: ["Robust ASR", "x-vectors", "Room acoustics"],
    },
    {
      role: "Engineer, AI & Industrial Intern",
      org: "Mercer Mettl",
      place: "Gurgaon, India",
      period: "Mar 2019 — Oct 2019",
      points: [
        "Built audio proctoring with Kaldi-based speaker diarization and verification to detect cheating in online assessments.",
        "Implemented automatic grading of interview videos end to end from an IEEE Transactions on Affective Computing paper, using speech features with SVM and Lasso regression.",
      ],
      tags: ["Speaker verification", "Kaldi"],
    },
  ],

  education: [
    {
      degree: "MS (Research), Electrical Engineering — Signal Processing & Machine Learning",
      school: "Indian Institute of Technology Kanpur",
      period: "2016 — 2019",
      note: "Thesis: dereverberation and denoising of single- and multi-channel speech with DNNs — a joint MAP formulation with deep priors solved by half-quadratic splitting, extended to multi-channel with beamforming.",
    },
    {
      degree: "B.Tech, Information and Communication Technology (Minor: Signal Processing)",
      school: "Dhirubhai Ambani Institute of Information and Communication Technology",
      period: "2011 — 2015",
    },
  ],

  publications: [
    {
      year: 2024,
      title: "Acoustic Model Adaptation in Noisy and Reverberated Scenarios Using Multi-task Learned Embeddings",
      authors: "A. Raikar, M. Soni, A. Panda, S. K. Kopparapu",
      venue: "APSIPA ASC",
    },
    {
      year: 2022,
      title: "Acoustic Model Adaptation in Reverberant Conditions Using Multi-task Learned Embeddings",
      authors: "A. Raikar, M. Soni, A. Panda, S. K. Kopparapu",
      venue: "EUSIPCO",
    },
    {
      year: 2022,
      title: "Acoustic Model Adaption Using x-vectors for Improved Automatic Speech Recognition",
      authors: "M. Soni, A. Raikar, A. Panda, S. K. Kopparapu",
      venue: "APSIPA ASC",
    },
    {
      year: 2022,
      title: "Synthetic Speech Detection Using Meta-Learning with Prototypical Loss",
      authors: "M. Pal, A. Raikar, A. Panda, S. K. Kopparapu",
      venue: "arXiv",
      url: "https://arxiv.org/abs/2201.09470",
    },
    {
      year: 2020,
      title: "Effect of Microphone Position Measurement Error on RIR and its Impact on Speech Intelligibility and Quality",
      authors: "A. Raikar, K. Nathwani, A. Panda, S. Kopparapu",
      venue: "INTERSPEECH",
    },
    {
      year: 2020,
      title: "Learning Based DOA Estimation in Adverse Acoustic Environment Using Coprime Circular Microphone Array",
      authors: "R. Gohil, A. Raikar, G. Routray, R. Hegde",
      venue: "APSIPA ASC",
    },
    {
      year: 2018,
      title: "Single-Channel Joint Speech Dereverberation and Denoising using Deep Priors",
      authors: "A. Raikar, S. Basu, R. M. Hegde",
      venue: "IEEE GlobalSIP",
    },
    {
      year: 2018,
      title: "Multi-Channel Joint Speech Dereverberation and Denoising using Deep Priors",
      authors: "A. Raikar, S. Basu, L. Pandey, R. M. Hegde",
      venue: "IEEE INDICON",
    },
    {
      year: 2015,
      title: "Combining Evidences from Mel Cepstral and Cochlear Cepstral Features for Speaker Recognition for Whispered Speech",
      authors: "A. Raikar, A. Gandhi, H. A. Patil",
      venue: "TSD (Springer LNAI)",
    },
  ],

  patents: [
    {
      title: "Method and System for Automatic Speech Recognition (ASR) Using Multi-Task Learned (MTL) Embeddings",
      id: "US12475882B2",
      status: "Granted · published 18 Nov 2025",
      office: "US",
      url: "https://patents.google.com/patent/US12475882B2",
    },
    {
      title: "Notification and Response Suggestion System for In-Cabin Activity Detection and Monitoring",
      id: "DE102024133985",
      status: "Filed 20 Nov 2024",
      office: "DE",
    },
    {
      title: "System and Method for Providing UWB-Based Response to Notification Events in a Vehicle",
      id: "IN202311087514",
      status: "Filed 21 Dec 2023",
      office: "IN",
    },
  ],

  talks: [
    "Guest speaker, Applied Data Science and Machine Intelligence: Fundamentals to Next-Generation AI — “Voice AI in the Automotive Space”.",
  ],

  skills: [
    { group: "Languages", items: ["Python", "MATLAB", "GNU Octave"] },
    { group: "Deep learning", items: ["PyTorch", "TensorFlow", "Keras"] },
    {
      group: "Speech toolkits",
      items: ["Kaldi", "k2 / icefall", "pyannote", "SpeechBrain", "NVIDIA NeMo", "Whisper"],
    },
    { group: "LLM", items: ["RAG", "LangChain", "LangGraph", "PEFT", "LoRA", "QLoRA"] },
    { group: "Tools", items: ["Docker", "LaTeX"] },
  ],
};
