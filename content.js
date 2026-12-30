// Site content that is shared by the English and Chinese editions.
window.leapworld = {
  // Path to the technical report (relative to the site root).
  reportUrl: "report/LeapWorld-1.0.pdf",

  // Continuous hero film. starts holds the onset (seconds) of its three stages.
  heroFilm: {
    src: "kepler-promo-v20.mp4",
    starts: [0, 5.8, 15.1],
    caption: "真实采集 · 点云与高斯 · 驾驶视角"
  },

  // Weather comparison grid: each row is a recorded case, each column a weather condition.
  weatherGrid: {
    base: "assets/weather",
    columns: ["original", "sunny", "rain", "fog", "snow"],
    cases: [
      "bag_11314750",
      "bag_12114405",
      "bag_15295413",
      "bag_15295824",
      "bag_18224951",
      "bag_18227035",
      "csv_135196",
      "csv_135198",
      "csv_1716324",
      "csv_1716325",
      "csv_1716346",
      "csv_1782038"
    ]
  },

  // Feedforward point-cloud mapping clips shown under Demonstrations.
  mappingClips: {
    base: "assets/mapping",
    cases: ["50861406", "43725589", "46312719", "46528972", "46772863"]
  }
};
