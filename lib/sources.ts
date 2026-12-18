import { readingCodes } from "./course";

type Source = {
  authors: string;
  title: string;
  edition: string;
  url: string;
  note?: string;
  further?: { topic: string; work: string; url: string };
  license?: "by" | "by-sa" | "by-nc";
};

export const groups = [
  { prefix: "F", name: "Foundations" },
  { prefix: "AT", name: "Advanced theory" },
  { prefix: "PI", name: "Practice and industry" },
];

export const sources: Record<string, Source> = {
  F1: {
    authors: "Karl Johan Åström and Richard M. Murray",
    title: "Feedback Systems: An Introduction for Scientists and Engineers",
    edition:
      "2nd ed., Princeton University Press. Electronic v3.1.5 dated 24 July 2020.",
    url: "https://fbswiki.org/wiki/index.php/Main_Page",
    note: "The electronic manuscript is for personal use.",
  },
  F2: {
    authors: "Xu Chen and Masayoshi Tomizuka",
    title:
      "Introduction to Modern Controls, with Illustrations in MATLAB and Python",
    edition:
      "2023, ISBN 9798860587496. Preview dated 24 June 2024, chapters 1–3.",
    url: "https://mcimp-book.github.io/",
  },
  F3: {
    authors: "Gene F. Franklin, J. David Powell and Michael L. Workman",
    title: "Digital Control of Dynamic Systems",
    edition:
      "3rd ed., Ellis-Kagle Press, e-Edition-2, 2022. ISBN 9780979122637.",
    url: "https://scsolutions.com/publication/digital-control-of-dynamic-systems-third-edition/",
  },
  F4: {
    authors: "Tyler Veness",
    title: "Controls Engineering in the FIRST Robotics Competition",
    edition: "Electronic text, revision 5fff1db dated 4 December 2026.",
    url: "https://github.com/calcmogul/controls-engineering-in-frc",
    note: "The book and companion code have separate terms.",
    license: "by-sa",
  },
  F5: {
    further: {
      topic: "Kalman filtering",
      work: "R. E. Kalman, A New Approach to Linear Filtering and Prediction Problems (1960)",
      url: "https://doi.org/10.1115/1.3662552",
    },
    authors: "Roger R. Labbe Jr.",
    title: "Kalman and Bayesian Filters in Python",
    edition: "Notebooks 01–14 and Appendix D.",
    url: "https://github.com/rlabbe/Kalman-and-Bayesian-Filters-in-Python",
    note: "The project README identifies the book license below and MIT for software. Check individual file notices before reuse.",
    license: "by",
  },
  F6: {
    authors: "Simo Särkkä",
    title: "Bayesian Filtering and Smoothing",
    edition: "1st ed., Cambridge University Press, 2013.",
    url: "https://www.cambridge.org/core/books/bayesian-filtering-and-smoothing/C372FB31C5D9A100F8476C1B23721A67",
    note: "The author’s manuscript is for personal use.",
  },
  AT1: {
    authors: "İbrahim Beklan Küçükdemiral",
    title: "Model Predictive Control: From Foundations to Advanced Topics",
    edition: "Zenodo, version 1, 29 March 2026. DOI 10.5281/zenodo.19310682.",
    url: "https://zenodo.org/records/19310682",
    license: "by-nc",
  },
  AT2: {
    authors: "James B. Rawlings, David Q. Mayne and Moritz M. Diehl",
    title: "Model Predictive Control: Theory, Computation, and Design",
    edition:
      "2nd ed., paperback, Nob Hill Publishing, 2020. Consulted 7th printing, November 2026.",
    url: "https://sites.engineering.ucsb.edu/~jbraw/mpc/",
  },
  AT3: {
    further: {
      topic: "Backstepping",
      work: "Miroslav Krstić, Ioannis Kanellakopoulos and Petar V. Kokotović, Nonlinear and Adaptive Control Design (1995)",
      url: "https://www.wiley.com/en-ca/nonlinear-and-adaptive-control-design-p-9780471127321",
    },
    authors: "Jean-Jacques E. Slotine and Weiping Li",
    title: "Applied Nonlinear Control",
    edition: "Prentice Hall, 1991. ISBN 0130408905.",
    url: "https://web.mit.edu/nsl/www/",
  },
  AT4: {
    authors: "Sigurd Skogestad and Ian Postlethwaite",
    title: "Multivariable Feedback Control: Analysis and Design",
    edition: "2nd ed., Wiley, 2005.",
    url: "https://skoge.folk.ntnu.no/book/",
  },
  AT5: {
    further: {
      topic: "SINDy",
      work: "Steven L. Brunton, Joshua L. Proctor and J. Nathan Kutz, Discovering governing equations from data by sparse identification of nonlinear dynamical systems (2016)",
      url: "https://pubmed.ncbi.nlm.nih.gov/27035946/",
    },
    authors: "Steven L. Brunton and J. Nathan Kutz",
    title:
      "Data-Driven Science and Engineering: Machine Learning, Dynamical Systems, and Control",
    edition:
      "2nd ed., Cambridge University Press, 2022. Consulted manuscript dated September 2021.",
    url: "https://databookuw.com/",
  },
  AT6: {
    authors: "Torsten Söderström and Petre Stoica",
    title: "System Identification",
    edition: "Prentice Hall, 1989. Authors’ 2001 reprint with errata.",
    url: "https://www.it.uu.se/research/syscon/Ident/",
  },
  PI1: {
    authors: "Rajesh Rajamani",
    title: "Vehicle Dynamics and Control",
    edition: "2nd ed., Springer, 2012.",
    url: "https://link.springer.com/book/10.1007/978-1-4614-1433-9",
  },
  PI2: {
    authors: "George Ellis",
    title:
      "Control System Design Guide: Using Your Computer to Understand and Diagnose Feedback Controllers",
    edition: "3rd ed., Elsevier Academic Press, 2004. ISBN 9780122374616.",
    url: "https://www.educate.elsevier.com/book/details/9780122374616",
  },
  PI3: {
    authors: "Karl Johan Åström and Tore Hägglund",
    title: "Advanced PID Control",
    edition: "ISA, 2006. ISBN 1556179421.",
    url: "https://www.isa.org/book/advanced-pid-control",
  },
  PI4: {
    authors: "Forest Fu, Sifan You, Harvey Chen and Mingrui Zhu",
    title:
      "Towards Functional Safety in On-Board Charger: Design Approach and Component Overview",
    edition: "Texas Instruments application note SFFSAY3, January 2026.",
    url: "https://www.ti.com/document-viewer/lit/html/SFFSAY3",
    note: "See Texas Instruments’ terms for use of this application note.",
  },
  PI5: {
    authors: "Rolf Isermann",
    title:
      "Fault-Diagnosis Systems: An Introduction from Fault Detection to Fault Tolerance",
    edition: "Springer, 2006. Selected material consulted.",
    url: "https://link.springer.com/book/10.1007/3-540-30368-5",
  },
  PI6: {
    further: {
      topic: "Pure pursuit",
      work: "R. Craig Coulter, Implementation of the Pure Pursuit Path Tracking Algorithm (CMU-RI-TR-92-01, 1992)",
      url: "https://publications.ri.cmu.edu/implementation-of-the-pure-pursuit-path-tracking-algorithm",
    },
    authors: "Kevin M. Lynch and Frank C. Park",
    title: "Modern Robotics: Mechanics, Planning, and Control",
    edition:
      "Cambridge University Press, 2017. Updated first edition preprint dated 30 December 2019.",
    url: "https://www.cambridge.org/core/books/modern-robotics/57C3BB1C6D5CB40320FA96E5FA3BCEC6",
    note: "The authors’ preprint is for personal use.",
  },
  PI7: {
    authors: "Adrian Medioli and Graham Goodwin",
    title:
      "Practical Control System Design: Real World Designs Implemented on Emulated Industrial Systems",
    edition: "1st ed., Wiley, 2024. Chapter 1 sample.",
    url: "https://www.wiley.com/en-us/practical-control-system-design-real-world-designs-implemented-on-emulated-industrial-systems-p-9781394168187",
  },
  PI8: {
    authors: "Tony R. Kuphaldt",
    title: "Lessons in Industrial Instrumentation",
    edition: "Version 3.00, last updated 10 June 2019.",
    url: "https://www.ibiblio.org/kuphaldt/socratic/sinst/book/liii_3v00.pdf",
    note: "This link opens a large PDF.",
    license: "by",
  },
  PI9: {
    authors: "Noah D. Manring and Roger C. Fales",
    title: "Hydraulic Control Systems",
    edition: "2nd ed., Wiley, 2019. Chapter 1 sample, Fluid Properties.",
    url: "https://www.wiley.com/en-us/hydraulic-control-systems-2nd-edition-p-9781119416470",
  },
};

export function licenseLink(code: NonNullable<Source["license"]>) {
  return {
    label: "CC " + code.toUpperCase() + " 4.0",
    href: "https://creativecommons.org/licenses/" + code + "/4.0/",
  };
}

function authorLine(authors: string) {
  return authors.endsWith(".") ? authors : authors + ".";
}

export function citation(code: string) {
  const s = sources[code];
  return authorLine(s.authors) + " " + s.title + ". " + s.edition;
}

export function readingCredit(reading: string) {
  return reading + " — " + readingCodes(reading).map(citation).join(" · ");
}

export function markdownCredit(code: string) {
  const s = sources[code];
  const license = s.license && licenseLink(s.license);
  return [
    authorLine(s.authors) + " [" + s.title + "](" + s.url + ").",
    s.edition,
    s.note,
    license && "[Text license · " + license.label + "](" + license.href + ").",
  ]
    .filter(Boolean)
    .join(" ");
}
