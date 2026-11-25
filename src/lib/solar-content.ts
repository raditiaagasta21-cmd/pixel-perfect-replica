export interface KnowledgeQuiz {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface SolarLesson {
  id: string;
  title: string;
  level: string;
  summary: string;
  explanation: string;
  definition: string;
  example: string;
  takeaways: string[];
  visual: string;
  quiz: KnowledgeQuiz;
}

export interface SolarComponent {
  id: string;
  title: string;
  group: string;
  purpose: string;
  works: string;
  types: string[];
  specifications: string[];
  selection: string;
  compatibility: string;
  mistakes: string[];
}

export interface SolarSystemType {
  id: string;
  title: string;
  summary: string;
  diagram: string;
  components: string[];
  advantages: string[];
  limitations: string[];
  applications: string[];
}

export interface SolarProject {
  id: string;
  title: string;
  level: string;
  description: string;
  budget: string;
  diagram: string;
  components: string[];
  steps: string[];
  safety: string[];
  result: string;
  quiz: KnowledgeQuiz;
}

export const solarLessons: SolarLesson[] = [
  {
    id: "solar-energy",
    title: "Introduction to Solar Energy",
    level: "Getting started",
    summary: "Follow sunlight as it becomes useful electricity.",
    explanation:
      "Solar energy is radiant light and heat from the Sun. Photovoltaic (PV) cells convert part of that light directly into electrical energy. A useful system also manages, stores, converts, and protects that energy.",
    definition: "Photovoltaic means producing an electric voltage when light reaches a material.",
    example:
      "A small panel can power a daylight garden light; a battery and controller let a cabin use solar energy after sunset.",
    takeaways: [
      "A panel makes electricity only while light is available.",
      "A battery stores energy; it does not create more energy.",
      "Every conversion and wire has losses, so planning uses safety and efficiency margins.",
    ],
    visual: "energy",
    quiz: {
      question: "What does a photovoltaic cell do?",
      options: ["Turns light into electrical energy", "Stores electricity overnight", "Changes AC into sunlight"],
      answer: 0,
      explanation: "PV cells convert light into electrical energy; storage and AC conversion need other equipment.",
    },
  },
  {
    id: "panel-work",
    title: "How Solar Panels Work",
    level: "Getting started",
    summary: "Understand the path from photons to a useful DC supply.",
    explanation:
      "Photons transfer energy to electrons in a semiconductor cell. The cell's built-in electric field separates charge, creating direct current (DC). Cells are connected into modules, and modules into arrays to meet a system's voltage and power needs.",
    definition: "A solar module is an electrically connected assembly of PV cells protected as one panel.",
    example:
      "A panel rated 400 W under standard test conditions does not produce 400 W every hour; sunlight, temperature, angle, and shade change its output.",
    takeaways: [
      "Nameplate watts are a test-condition rating, not a guarantee of everyday output.",
      "Panels normally supply DC electricity.",
      "Array wiring changes voltage and current; check both against the equipment limits.",
    ],
    visual: "cell",
    quiz: {
      question: "Why can a panel produce less than its nameplate watts?",
      options: ["Sunlight and temperature differ from test conditions", "Its label is measured in kWh", "Panels store output for night"],
      answer: 0,
      explanation: "The rating uses controlled test conditions; real irradiance, temperature, orientation, and shade vary.",
    },
  },
  {
    id: "photovoltaic",
    title: "Photovoltaic Technology",
    level: "Core ideas",
    summary: "Compare common PV cell materials and module construction.",
    explanation:
      "Most household modules use silicon cells. Cell design and manufacturing affect efficiency, temperature behavior, durability, and cost. A higher-efficiency panel makes more power from a given area, but the best choice also depends on price, available space, warranty, and the system design.",
    definition: "Module efficiency is the fraction of incoming solar power converted to electrical power under stated test conditions.",
    example:
      "Where roof space is tight, a higher-efficiency module may fit the target wattage in fewer panels; for an open shed roof, cost per watt may matter more.",
    takeaways: [
      "Monocrystalline silicon is common for modern modules; thin-film is used where flexibility or low weight matters.",
      "Compare module datasheets, temperature coefficients, dimensions, and warranties—not efficiency alone.",
      "Cell technology does not remove the need for safe electrical design.",
    ],
    visual: "cells",
    quiz: {
      question: "What does module efficiency describe?",
      options: ["The share of incoming light power converted under test conditions", "How much energy a battery stores", "How quickly an inverter starts"],
      answer: 0,
      explanation: "Efficiency compares electrical output with incoming solar power under specified test conditions.",
    },
  },
  {
    id: "electricity-basics",
    title: "Voltage, Current & Resistance",
    level: "Core ideas",
    summary: "A practical model for understanding electrical quantities.",
    explanation:
      "Voltage is electrical potential difference, measured in volts (V). Current is charge flow, measured in amperes (A). Resistance opposes current, measured in ohms (Ω). For a simple resistive circuit, Ohm's law is V = I × R. Real solar systems also need protection and equipment limits.",
    definition: "One ampere is one coulomb of charge passing a point each second.",
    example: "A 12 V load drawing 5 A uses 60 W because power equals voltage × current.",
    takeaways: [
      "Voltage pushes; current flows; resistance limits that flow.",
      "For DC circuits, watts = volts × amps.",
      "Higher current causes more cable heating and voltage drop, so cable sizing matters.",
    ],
    visual: "circuit",
    quiz: {
      question: "A 12 V DC load draws 5 A. What is its electrical power?",
      options: ["60 W", "2.4 W", "17 W"],
      answer: 0,
      explanation: "Power = voltage × current = 12 V × 5 A = 60 W.",
    },
  },
  {
    id: "energy-units",
    title: "Watts, Watt-hours, kW & kWh",
    level: "Core ideas",
    summary: "Separate how fast energy is used from how much is used.",
    explanation:
      "A watt (W) is a rate of power at a moment. A watt-hour (Wh) is energy: 1 W used for 1 hour. A kilowatt is 1,000 W; a kilowatt-hour is 1,000 Wh. Appliance wattage times usage hours estimates energy consumption.",
    definition: "Energy (Wh) = power (W) × time (hours), when the load's power is steady.",
    example: "A 60 W lamp used for 5 hours consumes 300 Wh, or 0.3 kWh.",
    takeaways: [
      "W or kW describe power; Wh or kWh describe energy.",
      "One kWh equals 1,000 Wh.",
      "Daily energy use helps size panels and batteries; simultaneous watts help size an inverter.",
    ],
    visual: "units",
    quiz: {
      question: "How much energy does a 100 W appliance use in 3 hours?",
      options: ["300 Wh", "33 Wh", "3,000 W"],
      answer: 0,
      explanation: "100 W × 3 h = 300 Wh. Energy units include hours; watts alone are power.",
    },
  },
  {
    id: "dc-ac",
    title: "DC vs AC Electricity",
    level: "Core ideas",
    summary: "See why an off-grid system may need an inverter.",
    explanation:
      "Direct current (DC) flows in one direction and is produced by panels and batteries. Alternating current (AC) reverses direction periodically and is used by many household appliances and utility grids. An inverter converts DC to AC; its output voltage, frequency, waveform, and power rating must suit the loads.",
    definition: "A pure sine wave is an AC waveform shaped to closely resemble utility power.",
    example:
      "A USB device can use DC from a suitable converter, while a standard household AC appliance needs an appropriately rated inverter.",
    takeaways: [
      "Match load type and voltage before choosing AC or DC distribution.",
      "An inverter adds conversion loss and standby consumption.",
      "Grid connection and AC work require qualified professionals.",
    ],
    visual: "waves",
    quiz: {
      question: "What does a standalone inverter do?",
      options: ["Converts DC electricity to AC electricity", "Stores solar energy", "Measures peak sun hours"],
      answer: 0,
      explanation: "A standalone inverter converts a DC supply into AC for compatible loads.",
    },
  },
  {
    id: "panel-types",
    title: "Solar Panel Types & Technologies",
    level: "Core ideas",
    summary: "Choose modules by fit, ratings, and verified specifications.",
    explanation:
      "Common modules use monocrystalline silicon; polycrystalline silicon remains in older installations. Thin-film technologies can be lightweight or flexible but often need more area for the same rated watts. Bifacial modules can use light on both faces when the site allows it. Read the exact module datasheet.",
    definition: "Bifaciality describes a module's ability to produce electricity from its rear side as well as its front.",
    example:
      "A bifacial module over a reflective surface may gain energy from rear-side light; a dark close roof may offer little rear-side benefit.",
    takeaways: [
      "Compare Voc, Isc, Vmp, Imp, dimensions, and temperature coefficients.",
      "Series connections add voltage; parallel connections add current.",
      "A panel family is not automatically compatible with a chosen controller.",
    ],
    visual: "panel",
    quiz: {
      question: "Which pair of module values is especially important for checking controller input limits?",
      options: ["Voc and Isc", "Panel color and frame finish", "Warranty length and packaging size"],
      answer: 0,
      explanation: "Open-circuit voltage and short-circuit current are key electrical limits to compare with the controller datasheet.",
    },
  },
  {
    id: "sun-hours",
    title: "Peak Sun Hours & Efficiency",
    level: "Core ideas",
    summary: "Estimate daily energy without assuming all daylight is full power.",
    explanation:
      "Peak sun hours express a day's solar irradiation as the equivalent number of hours at 1,000 W/m². They are not the number of daylight hours. Location, season, tilt, orientation, weather, shade, temperature, and system losses all affect usable energy.",
    definition: "Peak sun hours = daily solar irradiation (kWh/m²/day) divided by 1 kW/m².",
    example:
      "A site with 4.5 peak sun hours and a 1 kW array would produce about 4.5 kWh before system losses in the simplified estimate.",
    takeaways: [
      "Use location- and season-appropriate solar resource data for real design.",
      "Apply an efficiency factor for wiring, conversion, heat, and other losses.",
      "A yearly average can hide the low-sun season that matters for backup planning.",
    ],
    visual: "sun",
    quiz: {
      question: "Do 4 peak sun hours necessarily mean only 4 hours of daylight?",
      options: ["No; it is an equivalent solar-energy measure", "Yes, exactly", "Only when panels face south"],
      answer: 0,
      explanation: "Peak sun hours convert total daily irradiation into equivalent full-sun hours; daylight is usually longer.",
    },
  },
  {
    id: "shading",
    title: "Panel Performance & Shading",
    level: "Core ideas",
    summary: "Why a small shadow can matter more than expected.",
    explanation:
      "PV output changes with irradiance, cell temperature, orientation, soiling, and electrical configuration. Partial shade can reduce string output disproportionately because series-connected cells share current limits. Bypass diodes help limit hot spots but do not make shade harmless.",
    definition: "A bypass diode provides an alternate path around part of a module under certain shading conditions.",
    example:
      "A chimney shadow across one module can lower output in a string; shade analysis at different times of day helps choose array placement.",
    takeaways: [
      "Map shade across the whole day and across seasons.",
      "Keep panels clean and ventilated according to the maker's instructions.",
      "Do not assume optimizers or bypass diodes restore all lost energy.",
    ],
    visual: "shade",
    quiz: {
      question: "Why can partial shade on one module affect a series string?",
      options: ["Series current can be limited by the shaded section", "Shade increases battery voltage", "A bypass diode makes output constant"],
      answer: 0,
      explanation: "In a series path, current is constrained by the cells/modules in that path; bypass diodes help but do not eliminate losses.",
    },
  },
  {
    id: "off-grid",
    title: "Understanding Off-grid Systems",
    level: "Planning",
    summary: "Balance energy generation, storage, conversion, and load demand.",
    explanation:
      "An off-grid system is not electrically connected to a utility grid. A typical small system uses a PV array, charge controller, battery, protection devices, and sometimes an inverter. It must be designed for energy demand, worst-season solar resource, battery limits, surge loads, and verified equipment specifications.",
    definition: "Autonomy is the intended time a storage system can serve loads without useful charging input.",
    example:
      "A cabin using 2 kWh daily with one cloudy-day reserve needs more usable battery energy than one designed for only evening use.",
    takeaways: [
      "Size daily energy before choosing a panel or battery.",
      "Usable battery energy depends on voltage, capacity, depth-of-discharge limits, temperature, and efficiency.",
      "This app's outputs are planning estimates, not construction-ready electrical designs.",
    ],
    visual: "offgrid",
    quiz: {
      question: "Which set best describes the energy path in a typical off-grid system?",
      options: ["Panels → controller → battery → inverter/load", "Battery → panels → meter → grid", "Inverter → sunlight → controller"],
      answer: 0,
      explanation: "The controller manages PV charging, the battery stores energy, and an inverter supplies compatible AC loads.",
    },
  },
];

export const solarComponents: SolarComponent[] = [
  {
    id: "solar-panel",
    title: "Solar Panels",
    group: "Generation",
    purpose: "Convert sunlight into direct-current electricity for charging or direct use.",
    works: "Cells generate DC when light creates separated electrical charges in a semiconductor. Modules combine cells and include a junction box and bypass diodes.",
    types: ["Monocrystalline silicon", "Polycrystalline silicon", "Thin-film", "Bifacial modules"],
    specifications: ["Pmax (W)", "Voc and Isc", "Vmp and Imp", "Temperature coefficient", "Maximum series fuse and system voltage"],
    selection: "Start with energy needs, available area, climate, mounting, warranty, and total installed cost. Use the exact module datasheet rather than only the watt rating.",
    compatibility: "Array Voc, Isc, operating voltage, power, and series/parallel layout must stay within the controller and inverter limits, including temperature corrections.",
    mistakes: ["Sizing by watts alone", "Ignoring cold-weather Voc rise", "Mixing unlike modules without design checks"],
  },
  {
    id: "mppt-controller",
    title: "MPPT Charge Controllers",
    group: "Charging",
    purpose: "Manage PV charging while tracking a useful panel operating point.",
    works: "An MPPT controller converts array voltage and current to suit the battery charge stage while searching for a high-power operating point.",
    types: ["Standalone MPPT", "Integrated inverter/charger MPPT", "Single or multiple tracking inputs"],
    specifications: ["Maximum PV Voc", "Maximum PV Isc or input current", "Maximum PV power by battery voltage", "Battery charge current", "Supported battery profiles"],
    selection: "Size the output current for the array and battery voltage, then check every PV input and battery charging limit in the exact datasheet.",
    compatibility: "The array may exceed a nominal voltage only when its corrected Voc, current, power, and configuration fit the actual controller. A charge profile must suit the battery maker.",
    mistakes: ["Using output amps to check PV input limits", "Ignoring cold Voc", "Assuming every lithium battery accepts the same settings"],
  },
  {
    id: "pwm-controller",
    title: "PWM Charge Controllers",
    group: "Charging",
    purpose: "Switch and regulate panel charging to keep the battery within its charging stages.",
    works: "A pulse-width-modulated controller connects and disconnects the panel rapidly to regulate charging; panel voltage is generally pulled near battery voltage during charging.",
    types: ["Basic single-stage", "Multi-stage", "Controllers with low-voltage load outputs"],
    specifications: ["Rated charge current", "PV maximum voltage", "Battery voltage", "Battery chemistry and settings", "Load-output current"],
    selection: "PWM is often a simple option for a small array with nominal panel voltage matched to the battery. Compare total energy yield and full electrical ratings.",
    compatibility: "A higher-voltage series array is not automatically suitable; PWM generally needs the module operating voltage matched to the battery bank.",
    mistakes: ["Connecting an unmatched high-voltage array", "Exceeding current ratings", "Using an unsuitable battery charge profile"],
  },
  {
    id: "lead-acid",
    title: "Lead-acid Batteries",
    group: "Storage",
    purpose: "Store DC energy for later use in a solar system.",
    works: "Lead plates and an electrolyte store and release energy through reversible chemical reactions. Many designs need ventilation and careful charging control.",
    types: ["Flooded deep-cycle", "AGM", "Gel"],
    specifications: ["Nominal voltage", "Capacity and test rate", "Charge/float voltage", "Maximum charge current", "Cycle life at stated depth of discharge"],
    selection: "Check the maker's cycle-life curves, temperature limits, maintenance needs, ventilation requirements, and usable-energy guidance.",
    compatibility: "Battery charge voltages, current limits, temperature compensation, and series/parallel arrangement must match the controller and inverter settings.",
    mistakes: ["Treating starter batteries like deep-cycle batteries", "Repeated deep discharge", "Mixing old and new batteries"],
  },
  {
    id: "agm-gel",
    title: "AGM & Gel Batteries",
    group: "Storage",
    purpose: "Provide sealed lead-acid storage with electrolyte immobilized in a separator or gel.",
    works: "AGM holds electrolyte in a glass-fiber mat; gel batteries use a silica-thickened electrolyte. Both are valve-regulated and still require correct charging.",
    types: ["Absorbent glass mat", "Gel"],
    specifications: ["Charge-voltage range", "Maximum charge current", "Temperature range", "Cycle life", "Venting and installation orientation"],
    selection: "AGM and gel charge limits differ. Follow the exact model instructions for temperature, ventilation, and charging profile.",
    compatibility: "Do not select a generic sealed-lead profile without confirming that its absorption and float voltages suit the exact battery.",
    mistakes: ["Overcharging gel batteries", "Placing any battery in an unventilated living space", "Ignoring temperature derating"],
  },
  {
    id: "lithium-ion",
    title: "Lithium-ion Batteries",
    group: "Storage",
    purpose: "Store energy in a rechargeable lithium-based cell chemistry.",
    works: "Lithium ions move between electrodes during charging and discharging. System protection and a battery-management system monitor cell conditions.",
    types: ["LiFePO4 / LFP", "NMC", "Other manufacturer-specific chemistries"],
    specifications: ["Chemistry and nominal voltage", "BMS continuous and peak current", "Charge-temperature range", "Usable capacity", "Communications and warranty"],
    selection: "Use a complete, documented battery system with specified protection, approved charging profile, temperature limits, and service support.",
    compatibility: "The BMS must coordinate with charger and inverter current, voltage, low-temperature behavior, and communications where required.",
    mistakes: ["Calling all lithium chemistries interchangeable", "Charging outside temperature limits", "Bypassing the BMS"],
  },
  {
    id: "lifepo4",
    title: "LiFePO4 Batteries",
    group: "Storage",
    purpose: "Offer lithium iron phosphate storage with a relatively stable cell chemistry for suitable stationary systems.",
    works: "A battery-management system protects cells from voltage, current, and temperature conditions beyond the manufacturer's allowed range.",
    types: ["12.8 V nominal modules", "24/25.6 V modules", "48/51.2 V rack or wall batteries"],
    specifications: ["Cell and pack voltage limits", "BMS continuous/peak current", "Charge-temperature limits", "Series/parallel permission", "Cycle-life conditions"],
    selection: "Size from usable kWh, BMS current, cold-climate charging needs, safety listing, and the maker's approved installation method.",
    compatibility: "Nominal voltage alone does not establish compatibility; confirm voltage windows, current, charge profile, communications, and allowed parallel strings.",
    mistakes: ["Charging below the allowed temperature", "Ignoring BMS discharge cutoffs", "Mixing battery models in one bank"],
  },
  {
    id: "inverter",
    title: "Solar Inverters",
    group: "Conversion",
    purpose: "Convert DC electricity into AC for compatible equipment or system use.",
    works: "Power electronics switch DC to synthesize AC at a specified voltage and frequency. Hybrid units may also manage charging and grid connections.",
    types: ["Standalone/off-grid", "Grid-tied", "Hybrid", "Microinverter"],
    specifications: ["Continuous output power", "Surge rating and duration", "DC voltage window", "AC voltage/frequency", "Efficiency and idle draw"],
    selection: "Add simultaneous running watts and check motor/compressor starts, waveform, ambient-temperature derating, battery current, and local codes.",
    compatibility: "The battery voltage and current must match; grid-tied interconnection is a regulated professional design, not a DIY connection.",
    mistakes: ["Sizing only from a daily kWh total", "Ignoring surge duration", "Connecting grid equipment without approval and qualified installation"],
  },
  {
    id: "pure-sine",
    title: "Pure Sine Wave Inverters",
    group: "Conversion",
    purpose: "Supply AC with a waveform suited to a wide range of household and electronic loads.",
    works: "An inverter synthesizes an AC waveform close to a sine wave; it still has limits for output, power factor, surge, temperature, and load type.",
    types: ["Standalone battery inverter", "Hybrid inverter with charging", "Modified sine-wave units (not pure sine)"],
    specifications: ["Continuous watts/VA", "Surge power and time", "THD", "DC input range", "Idle draw and thermal derating"],
    selection: "Use the load maker's input requirements, include starting load, and compare inverter surge duration with the appliance start profile.",
    compatibility: "Check frequency, voltage, neutral/ground arrangement, transfer switching, and battery current with a qualified designer.",
    mistakes: ["Assuming a sine-wave label proves enough surge capacity", "Ignoring DC cabling and protection", "Using an undersized battery"],
  },
  {
    id: "cables",
    title: "Solar Cables & Connectors",
    group: "Connections",
    purpose: "Carry DC or AC current while controlling heating, voltage drop, and environmental exposure.",
    works: "Conductor material and area set resistance; insulation, temperature rating, UV resistance, and installation method define where a cable can be used.",
    types: ["PV wire", "Battery cable", "AC building wire", "Factory-matched connector assemblies"],
    specifications: ["Conductor size and material", "Voltage/current rating", "Temperature and UV rating", "Voltage drop", "Environmental and installation rating"],
    selection: "Cable size depends on current, length, allowed voltage drop, temperature, bundling, and local electrical rules; use a qualified design for fixed wiring.",
    compatibility: "Connectors must be the same approved type and manufacturer family unless cross-mating is explicitly listed by their makers.",
    mistakes: ["Choosing cable by appearance", "Using mismatched connectors", "Ignoring strain relief, water ingress, or conductor heating"],
  },
  {
    id: "mc4",
    title: "MC4 Connectors",
    group: "Connections",
    purpose: "Provide a touch-protected connection system used on many PV modules and cables.",
    works: "A compatible male/female pair locks together and uses seals and contacts designed for specified PV conditions.",
    types: ["Manufacturer-specific MC4-compatible families", "Branch connectors listed for a specific application"],
    specifications: ["Exact connector family", "Voltage/current rating", "Wire gauge range", "Temperature and IP rating", "Required crimp tooling"],
    selection: "Use the module maker's specified connector and the exact matching contact, seal, cable range, and approved crimp tool.",
    compatibility: "Similar-looking PV connectors may not be cross-mated safely; verify manufacturer compatibility and the listing.",
    mistakes: ["Mixing connector brands", "Using pliers instead of the correct crimp tool", "Unplugging under load"],
  },
  {
    id: "protection",
    title: "Fuses & Circuit Breakers",
    group: "Protection",
    purpose: "Interrupt fault current and isolate circuits when correctly selected and installed.",
    works: "A fuse element melts or a breaker mechanism opens under specified current conditions; DC interruption ratings differ from AC ratings.",
    types: ["PV string fuses", "Battery fuses", "DC disconnects", "AC breakers"],
    specifications: ["Continuous current", "Voltage and DC interrupt rating", "Fuse class/curve", "Conductor ampacity", "Coordination and location"],
    selection: "Protection must suit the conductor, source fault current, voltage, interrupt duty, equipment instructions, and applicable code.",
    compatibility: "AC-rated devices are not automatically safe for DC. Battery fault current can be very high and requires a correctly rated device near the source.",
    mistakes: ["Oversizing a fuse to stop nuisance trips", "Using an AC-only breaker on DC", "Treating a disconnect as overcurrent protection"],
  },
  {
    id: "mounting",
    title: "Mounting Structures",
    group: "Mechanical",
    purpose: "Support modules against wind, snow, corrosion, and long-term movement.",
    works: "Rails, clamps, and anchors transfer loads into a roof or foundation; roof penetrations must remain weather-tight and structural capacity must be verified.",
    types: ["Roof rails", "Ground mounts", "Pole mounts", "Ballasted systems"],
    specifications: ["Wind and snow design load", "Roof or soil attachment", "Corrosion rating", "Module clamp zone", "Grounding/bonding instructions"],
    selection: "Match the mounting product to the module's clamp zones, roof assembly, wind/snow loads, corrosion environment, and local permit rules.",
    compatibility: "Modules, clamps, rails, roof attachment, flashing, and grounding components must be approved as a complete installation method.",
    mistakes: ["Clamping outside the module zone", "Damaging the roof membrane", "Ignoring corrosion and wind uplift"],
  },
  {
    id: "monitoring",
    title: "Battery Monitoring Systems",
    group: "Monitoring",
    purpose: "Estimate battery state and track current, voltage, temperature, or cell condition.",
    works: "A shunt-based monitor measures current entering and leaving a battery bank; a battery BMS monitors cell-level limits and can disconnect the pack.",
    types: ["Shunt-based state-of-charge monitor", "Battery BMS", "Inverter/charger monitoring"],
    specifications: ["Current rating", "Shunt location", "Voltage range", "Temperature input", "Communications and alarms"],
    selection: "Choose a monitor that fits the battery chemistry, current, wiring topology, and intended alarm or data interface.",
    compatibility: "A state-of-charge monitor estimates energy; it does not replace the battery's BMS, fuses, or manufacturer limits.",
    mistakes: ["Bypassing current around a shunt", "Confusing a monitor with protection", "Using uncalibrated capacity settings"],
  },
];

export const solarSystems: SolarSystemType[] = [
  {
    id: "off-grid",
    title: "Off-grid",
    summary: "Runs independently of the utility grid, with storage sized for the intended backup period.",
    diagram: "off-grid",
    components: ["PV array", "Charge controller", "Battery and protection", "Inverter for AC loads", "DC/AC load circuits"],
    advantages: ["Useful where no grid connection exists", "Can provide local backup when designed for it", "Teaches energy budgeting and storage"],
    limitations: ["Requires careful storage and seasonal generation planning", "Batteries need safe siting and maintenance", "Equipment and wiring need verified compatibility"],
    applications: ["Remote cabins", "Portable backup", "Small learning systems"],
  },
  {
    id: "grid-tied",
    title: "Grid-tied",
    summary: "Connects PV generation to the utility under approved interconnection rules; many systems shut down during an outage.",
    diagram: "grid-tied",
    components: ["PV array", "Grid-interactive inverter", "AC disconnects/protection", "Utility meter and approved connection"],
    advantages: ["Can offset grid energy use", "May avoid a battery in a standard design", "Uses grid supply when solar is insufficient"],
    limitations: ["Usually will not power a home during an outage without approved backup equipment", "Requires utility approval and permits", "Must be installed by qualified professionals"],
    applications: ["Permitted rooftop systems", "Commercial solar arrays", "Homes with utility access"],
  },
  {
    id: "hybrid",
    title: "Hybrid",
    summary: "Combines grid connection and battery storage through equipment designed for both operating modes.",
    diagram: "hybrid",
    components: ["PV array", "Hybrid inverter/charger", "Battery with BMS", "Grid connection", "Critical-load subpanel and protection"],
    advantages: ["Can store solar for later use", "May supply selected loads during an outage", "Can coordinate solar, battery, and grid"],
    limitations: ["More controls and compatibility checks", "Backup capability depends on equipment and wiring", "Grid connection requires qualified design and approval"],
    applications: ["Homes seeking backup", "Sites with time-of-use tariffs", "Systems needing managed storage"],
  },
];

export const solarProjects: SolarProject[] = [
  {
    id: "portable-charger",
    title: "Portable Solar Charger",
    level: "Beginner",
    description: "Explore how a small PV module and regulated USB output can recharge a portable device in daylight.",
    budget: "$25–$100 (illustrative; prices vary by region)",
    diagram: "panel → regulated USB output → device",
    components: ["5–20 W rated panel", "Regulated USB output or power bank with solar input", "Manufacturer-matched cables", "Weather-resistant enclosure"],
    steps: ["Read the panel's voltage and power label.", "Identify the device input voltage and current from its maker.", "Use a regulated charging product rated for both panel and device.", "Observe output changes between full sun and shade; record the time and conditions."],
    safety: ["Use only a purpose-made regulated output; never connect a panel directly to a phone.", "Keep connectors dry and follow the product's temperature limits.", "Do not leave lithium power banks in a hot vehicle or direct sun."],
    result: "You will see that power changes with sunlight and that a regulator protects sensitive electronics from an uncontrolled panel output.",
    quiz: {
      question: "Why should a raw panel not be connected directly to a phone?",
      options: ["The panel output varies and may not match the phone's charging input", "Phones only accept AC", "A panel stores too much electricity"],
      answer: 0,
      explanation: "Device charging needs a regulated supply within the manufacturer's voltage/current range.",
    },
  },
  {
    id: "basic-12v",
    title: "Basic 12 V Solar System",
    level: "Beginner",
    description: "Map the relationships in a small DC system before choosing equipment.",
    budget: "$150–$600 (illustrative; battery and protections change the total)",
    diagram: "panel → controller → fused battery → rated DC load",
    components: ["50–100 W PV module", "12 V nominal-compatible controller", "12 V deep-cycle battery with protection", "Low-voltage DC load", "Rated cable and disconnects"],
    steps: ["List the DC load wattage and expected daily hours.", "Estimate daily Wh and compare it with the local solar resource.", "Select a controller and battery only after checking their exact datasheets.", "Have an experienced adult or qualified person review every protection and wiring plan before any build."],
    safety: ["This project does not provide wiring instructions.", "Battery short circuits can cause fire; use correctly rated protection selected for the actual circuit.", "Keep battery terminals covered and follow the battery maker's ventilation and charge guidance."],
    result: "You will learn why nominal voltage, daily energy, controller limits, and battery usable capacity must be planned together.",
    quiz: {
      question: "What should be checked before pairing a panel with a charge controller?",
      options: ["Array voltage, current, and power against the controller's exact limits", "Only the panel's brand color", "Only the controller's display size"],
      answer: 0,
      explanation: "PV voltage, current, and power must fit the controller's electrical specifications and operating conditions.",
    },
  },
  {
    id: "emergency-backup",
    title: "Solar Emergency Backup",
    level: "Intermediate",
    description: "Plan selected essential loads, runtime, and battery reserve without assuming a whole home can be powered.",
    budget: "$500–$2,500+ (illustrative; capacity and certified equipment drive cost)",
    diagram: "PV → charge controller → protected battery → inverter → selected backup loads",
    components: ["PV array sized for recovery charging", "Battery with documented usable capacity", "Inverter with continuous and surge ratings", "Source/battery protection", "A planned list of essential loads"],
    steps: ["Separate essential loads from high-demand or nonessential equipment.", "Record each load's watts, hours, and startup needs.", "Calculate target energy and backup duration using conservative seasonal sun hours.", "Review battery, inverter, and protection compatibility with a qualified designer."],
    safety: ["Do not backfeed a home circuit through a receptacle.", "Transfer equipment and home wiring require an electrician and permits.", "Fuel generators must never be operated indoors or near openings; follow their maker's safety instructions."],
    result: "You will understand how a critical-load plan differs from powering an entire home and why recovery charging matters.",
    quiz: {
      question: "Which approach is safest for a home backup plan?",
      options: ["Select named essential loads and use approved transfer equipment installed by a professional", "Plug an inverter into a wall outlet to energize the house", "Ignore appliance starting power"],
      answer: 0,
      explanation: "A defined critical-load plan and professionally installed transfer equipment avoid dangerous backfeeding.",
    },
  },
  {
    id: "small-offgrid",
    title: "Small Off-grid Solar System",
    level: "Intermediate",
    description: "Build a preliminary architecture for a small cabin or workshop using a full energy budget.",
    budget: "$1,000–$5,000+ (illustrative; system size, battery, and site work vary widely)",
    diagram: "PV array → MPPT controller → battery bank → inverter → dedicated loads",
    components: ["PV modules with reviewed string design", "MPPT controller rated for the coldest-site Voc", "Battery bank with documented BMS/charge limits", "Pure sine wave inverter sized for loads and surge", "Mounting, grounding, disconnects, and protection designed to code"],
    steps: ["Inventory loads, simultaneous demand, and seasonal use.", "Estimate daily Wh, peak sun hours, panel capacity, storage, and inverter surge.", "Compare each actual component datasheet and local installation requirements.", "Have a qualified solar electrician review and install the system."],
    safety: ["This learning plan is not an electrical design or wiring guide.", "Grounding, lightning protection, battery protection, and high-voltage PV require qualified professionals.", "Never work on energized PV wiring; sunlight can keep an array live."],
    result: "You will have a preliminary checklist for evaluating a real off-grid design with site-specific data and verified equipment.",
    quiz: {
      question: "Why can this planner not declare real equipment compatible from wattage alone?",
      options: ["Voltage, current, chemistry, temperature, and protection limits also matter", "Wattage is never useful", "Battery labels are optional"],
      answer: 0,
      explanation: "Compatibility depends on complete electrical, thermal, battery, and protection specifications—not just nominal watts.",
    },
  },
];

export const safetyGuides = [
  { title: "High-voltage DC and AC", detail: "PV strings can remain energized in sunlight and DC arcs are difficult to interrupt. High-voltage wiring, AC circuits, and grid connections belong to qualified professionals." },
  { title: "Batteries and fault current", detail: "A battery can deliver very high fault current. Use the manufacturer's limits, correctly rated protection, covered terminals, and required ventilation or temperature controls." },
  { title: "Grounding and lightning", detail: "Grounding, bonding, surge protection, and lightning protection depend on the building, array, and local rules. Have the design reviewed and installed by a qualified professional." },
  { title: "Cables and connectors", detail: "Use compatible listed connectors, correct tools, rated cable, strain relief, and weather protection. Never unplug a PV connector under load." },
  { title: "Mounting and weather", detail: "Roof load capacity, wind uplift, snow, flashing, and corrosion need site-specific checks. Do not climb or alter a roof without proper training and fall protection." },
  { title: "Cleaning and inspection", detail: "Follow the panel maker's cleaning instructions, avoid abrasive materials and thermal shock, and inspect for damage only from a safe position." },
  { title: "Troubleshooting", detail: "For burning smells, hot cables, sparks, battery swelling, damaged insulation, water intrusion, or a breaker that repeatedly trips, stop using the system and contact a qualified technician." },
];