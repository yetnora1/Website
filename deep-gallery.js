/**
 * deep-gallery.js — Cinematic Deep Gallery Engine v2.5
 *
 * Features:
 *   - Fullscreen overlay with depth-zoom transitions
 *   - Rich, department-specific gallery data (Architecture, Civil, IT, Sanitary, Portfolio)
 *   - Auto-assigned images with generated technical descriptions
 *   - Thumbnails, dots, arrows, keyboard, wheel, touch navigation
 *   - Mouse parallax on active image
 *   - Progress bar
 */

(function () {
    'use strict';

    /* ══════════════════════════════════════════════════════════════
       GALLERY DATA — Categorized Assets with Descriptions
       ══════════════════════════════════════════════════════════════ */
    const GALLERY_DATA = {

        /* ── Architecture (Key: arch_front, arch_1, arch_2) ────────────────── */
        'arch_front': {
            badge: 'Architecture — Featured Showcase',
            items: [
                {
                    img: 'media/optimized/arch-hero-poster.jpg', pos: 'center top',
                    title: 'Axelborg Twin Towers',
                    desc: 'Two interlocking towers clad in geometric copper-toned facets rising above the Copenhagen skyline. The facade\'s parametric diamond grid maximises daylight penetration.',
                    specs: { 'Height': '160m', 'Facade': 'Parametric Copper', 'Atrium': '6-Storey', 'Type': 'Mixed-Use' }
                },
                {
                    img: 'axel-towers-building-view-from-street-copenhagen-downtown-denmark_759575-1984.jpg', pos: 'center center',
                    title: 'Axel Towers — Street Perspective',
                    desc: 'Ground-level view looking up at the Axel Towers from the downtown boulevard, showing the sculptural interplay of the two towers and how the building mass responds to the surrounding urban grain.',
                    specs: { 'Level': 'Street View', 'Integration': 'Seamless', 'Material': 'Bronze Alloy', 'Scale': 'Human' }
                },
                {
                    img: 'beautiful-low-angle-shot-spiky-modern-architecture-urban-city_181624-1543.jpg', pos: 'center center',
                    title: 'Angular Glass Tower',
                    desc: 'Dramatic upward perspective of a high-rise with sharply angled glass fins and a serrated roofline, emphasising the vertical dynamism of contemporary curtain-wall construction against an open sky.',
                    specs: { 'Perspective': 'Low-Angle', 'Fins': 'Glass', 'Profile': 'Serrated', 'Dynamic': 'High' }
                },
                {
                    img: 'beautiful-modern-building-modern-architecture_181624-21692.jpg', pos: 'center center',
                    title: 'Modern Commercial Facade',
                    desc: 'A mid-rise commercial building with a clean rectilinear envelope, floor-to-ceiling glazing on the upper levels, and a sculpted stone base — balancing corporate precision with civic presence.',
                    specs: { 'Type': 'Commercial', 'Glazing': 'Floor-To-Ceiling', 'Base': 'Sculpted Stone', 'Precision': 'High' }
                },
                {
                    img: 'beautiful-black-white-upshot-new-york-city-subway-s-wtc-cortlandt-station-k-oculus_181624-1651.jpg', pos: 'center center',
                    title: 'WTC Oculus Transit Hub Interior',
                    desc: 'Monochrome upshot of the World Trade Center Oculus station hall — Calatrava\'s soaring white-ribbed spine roof converges overhead, flooding the concourse with diffuse natural light through the central skylight oculus.',
                    specs: { 'Type': 'Transit Hub', 'Structure': 'Ribbed Spine', 'Light': 'Diffuse Natural', 'Architect': 'Calatrava' }
                },
                {
                    img: 'greyscale-shot-parametric-architecture-interior_181624-54989.jpg', pos: 'center center',
                    title: 'Parametric Interior — Fluid Shell',
                    desc: 'Greyscale study of a parametrically modelled interior shell: continuous doubly-curved surfaces fold from floor to ceiling, eliminating the traditional wall–ceiling boundary and turning structural form into spatial experience.',
                    specs: { 'Modeling': 'Parametric', 'Surface': 'Doubly-Curved', 'Boundary': 'Seamless', 'Experience': 'Fluid' }
                }
            ]
        },

        'arch_1': {
            badge: 'Architecture — Structural Design',
            items: [
                {
                    img: 'axelborg-towers-modern-architecture_181624-37834.jpg', pos: 'center top',
                    title: 'The Zenith Spire',
                    desc: 'A 52-storey commercial landmark featuring a programmable electrochromic facade. At night, its cyan LED pulse synchronises with the city\'s digital heartbeat.',
                    specs: { 'Height': '218 m', 'Floors': '52', 'Facade': 'AI-Reactive Glass', 'Nodes': '38,400' }
                },
                {
                    img: '2108-baachitecc_939631-1.jpg', pos: 'center center',
                    title: 'Parametric Void Study',
                    desc: 'Analysis of natural lighting through generative geometric volumes. The building skin acts as a solar harvester while providing complex shadow play across the internal atrium.',
                    specs: { 'Lux Level': 'Adaptive', 'Harvesting': 'Photovoltaic', 'Geometry': 'Parametric', 'Efficiency': '+18%' }
                },
                {
                    img: 'abstract-geometric-shapes-architecture-background-modern-concrete-walls-beams-detail-fragment-shapes-empty-structure-angles-volumes-composition-lines_1033579-189163.jpg', pos: 'center center',
                    title: 'Geometric Structural Beams',
                    desc: 'Exposed concrete structural elements utilizing high-strength composite materials. The design maximizes internal volume while maintaining extreme rigid stability.',
                    specs: { 'Material': 'Nano-Concrete', 'Finish': 'Exposed', 'Strength': 'C80/95', 'Damping': 'Active' }
                },
                {
                    img: 'arch_d3.png', pos: 'center center',
                    title: 'Biophilic Atrium',
                    desc: 'A vertical garden system integrated into the central structural core. It provides natural air filtration and cooling, reducing the building\'s carbon footprint by 34%.',
                    specs: { 'Flora Count': '1,200+', 'Filter Rate': '90m³/hr', 'Cooling': 'Passive', 'CO2 Offset': '1.2t/yr' }
                },
                {
                    img: 'axel-towers-building-view-from-street-copenhagen-downtown-denmark_759575-1985.jpg', pos: 'center center',
                    title: 'Curvilinear Urban Form',
                    desc: 'Redefining street-level engagement through organic, circular tower geometries. The overlapping volumes create unique micro-climates and protected public spaces.',
                    specs: { 'Radius': 'Variable', 'Linkages': 'Aerial', 'Public Space': '2,400m²', 'Cladding': 'Zinc' }
                },

                {
                    img: 'beautiful-modern-building-modern-architecture_181624-21692.jpg', pos: 'center center',
                    title: 'Reflective Glass Matrix',
                    desc: 'Utilizing triple-glazed smart panels that adjust opacity based on solar intensity. The building skin reduces cooling energy requirements by 40%.',
                    specs: { 'U-Value': '0.7', 'SHGC': '0.22', 'Smart Glass': 'Electro', 'Controls': 'DALI' }
                }
            ]
        },

        'arch_2': {
            badge: 'Architecture — Conceptual Phase',
            items: [
                {
                    img: 'architectural-sketches-line-art-rendering-building-designs_1305429-3243.jpg', pos: 'center center',
                    title: 'Generative Sketch Logic',
                    desc: 'Initial wireframe ideation using neural-assisted sketching. Every line represents a structural load path optimized for material efficiency.',
                    specs: { 'Iteration': '14-B', 'AI Model': 'Arch-GPT', 'Logic': 'Fractal', 'Complexity': 'High' }
                },
                {
                    img: 'architecture-3d-rendering-illustration-modern-minimal-house-with-natural-landscape_62754-3299.jpg', pos: 'center center',
                    title: 'Net-Zero Residential Unit',
                    desc: 'A prototype for modular sustainable living. Features include a self-sustaining water loop and an integrated solar "leaf" skin.',
                    specs: { 'Footprint': 'Net-Zero', 'Energy': 'Hybrid', 'Water': 'Recycled', 'Rating': 'Platinum' }
                },
                {
                    img: 'contemporary-islamic-architecture-with-clean-lines-minimalist-aesthetic_230068-14409.jpg', pos: 'center center',
                    title: 'Cultural Minimalist Form',
                    desc: 'Blending traditional geometric patterns with modern minimalist volumes. The play of light through perforated screens creates a meditative environment.',
                    specs: { 'Style': 'Contemporary', 'Screening': 'Laser-Cut', 'Ambient': 'Diffused', 'Context': 'Urban' }
                },
                {
                    img: 'arch_1.png', pos: 'center center',
                    title: 'Luminous Corridor',
                    desc: 'Inter-tower walkway featuring integrated fiber-optic lighting and kinetic floor sensors. It serves as a social bridge between two commercial hubs.',
                    specs: { 'Span': '18m', 'Lighting': 'OLED', 'Sensors': 'Piezo', 'Capacity': '200ppl' }
                },
                {
                    img: 'architecture-3d-rendering-illustration-modern-minimal-house-with-natural-landscape_62754-3300.jpg', pos: 'center center',
                    title: 'Landscape Integration',
                    desc: 'A residential extension designed to minimize environmental impact. The green roof system provides natural insulation and enhances local biodiversity.',
                    specs: { 'R-Value': '6.2', 'Species': '18 Local', 'Soil Depth': '25cm', 'Recycle': '95%' }
                },
                {
                    img: 'contemporary-triangle-shape-design-modern-architecture-building-exterior_146508-379.jpg', pos: 'center center',
                    title: 'Angular Expressionism',
                    desc: 'A bold cultural center featuring sharp, triangular geometries that challenge traditional architectural perceptions and optimize structural mass.',
                    specs: { 'Angle': '45° Opt', 'Volume': '12k m³', 'Facade': 'Aluminum', 'Rating': 'BREEAM Ex' }
                },
                {
                  img: 'hotel_664434-4477.jpg', pos: 'center center',
                  title: 'Hospitality Nexus',
                  desc: 'High-density luxury hotel complex with integrated smart-room technology and a centralized environmental control center.',
                  specs: { 'Units': '450', 'Tech': 'IoT-Native', 'Service': 'Automated', 'View': 'Panoramic' }
                }
            ]
        },

        /* ── Civil Engineering (Key: civil_front, civil_1, civil_2, civil_3) ── */
        'civil_front': {
            badge: 'Civil Engineering — Featured Showcase',
            items: [
                {
                    img: 'media/optimized/civil-hero-poster.jpg', pos: 'center center',
                    title: 'Stone Arch Bridge — Mountain Gorge',
                    desc: 'A historic multi-span stone arch bridge spanning a deep mountain ravine, surrounded by dense forest. The structure demonstrates masonry arch technology at its most resilient.',
                    specs: { 'Type': 'Stone Arch', 'Lifespan': 'Centuries', 'Load': 'Seismic/Flood', 'Resilience': 'High' }
                },
                {
                    img: 'pexels-gary-ashford-613354-5772987.jpg', pos: 'center center',
                    title: 'Cable-Stay Bridge — Dusk Crossing',
                    desc: 'A modern cable-stay bridge photographed at dusk, its A-shaped pylon backlit by a gradient sky. Fan-pattern stay cables distribute loads symmetrically to the composite deck.',
                    specs: { 'Pylon': 'A-Shaped', 'Cables': 'Fan-Pattern', 'Deck': 'Composite', 'Span': 'Long' }
                },
                {
                    img: 'pexels-szafran-36349753.jpg', pos: 'center center',
                    title: 'Urban Freeway Interchange',
                    desc: 'Aerial photograph of a multi-level highway interchange — overpass ramps weave through the urban fabric, channelling thousands of vehicles simultaneously.',
                    specs: { 'Flow': 'High-Capacity', 'Modeling': 'Precision', 'Continuity': 'Structural', 'Type': 'Multi-Level' }
                },
                {
                    img: 'pexels-davideibiza-1734326.jpg', pos: 'center center',
                    title: 'Steel Truss Bridge — Structural Close-Up',
                    desc: 'Detailed shot of a riveted steel truss span, revealing the lattice of primary chords, diagonals, and verticals. This cross-braced geometry transfers live loads efficiently.',
                    specs: { 'Structure': 'Riveted Truss', 'Geometry': 'Cross-Braced', 'Joints': 'Thermal Expansion', 'Load Transfer': 'Efficient' }
                },
                {
                    img: 'civil_2.png', pos: 'center center',
                    title: 'High-Rise Construction Scaffolding',
                    desc: 'Steel scaffolding encasing a rising concrete core during active construction. Shoring towers, climbing formwork, and temporary bracing work in concert to maintain verticality.',
                    specs: { 'Formwork': 'Climbing', 'Shoring': 'Tower Arrays', 'Bracing': 'Temporary', 'Height': '30+ Storeys' }
                }
            ]
        },

        'civil_1': {
            badge: 'Civil Engineering — Infrastructure',
            items: [
                {
                    img: 'civil_1.png', pos: 'center center',
                    title: 'Aurora Overpass',
                    desc: 'A 3.2 km cable-stay bridge spanning the coastal estuary. It utilizes glow-reactive tension cables that shift color spectrum under variable wind loads.',
                    specs: { 'Total Span': '3.2 km', 'Max Load': '18,400 kN', 'Cable Stays': '648', 'Design Life': '300 yr' }
                },
                {
                    img: 'pexels-gary-ashford-613354-5772987.jpg', pos: 'center center',
                    title: 'Vertical Core Construction',
                    desc: 'Structural engineering of a high-rise core. Utilizing self-climbing formwork and real-time laser verticality monitoring.',
                    specs: { 'Cycle Time': '4 Days', 'Precision': '±2mm', 'Concrete': 'High-Flow', 'System': 'Doka-X' }
                },
                {
                    img: 'pexels-ivan-s-4458210.jpg', pos: 'center center',
                    title: 'Foundation Grid Array',
                    desc: 'Technical view of deep-pile foundation reinforcement. Every intersection is mapped via GPS for total structural audit transparency.',
                    specs: { 'Pile Depth': '45m', 'Rebar Grade': 'B500B', 'GPS Sync': 'RTK', 'Audit': 'QA-Pass' }
                },
                {
                    img: 'beautiful-black-white-upshot-new-york-city-subway-s-wtc-cortlandt-station-k-oculus_181624-1651.jpg', pos: 'center center',
                    title: 'Subterranean Transit Hub',
                    desc: 'Detailed structural view of a major transit terminal core. The parametric rib-system provides both structural support and aesthetic identity.',
                    specs: { 'Material': 'Steel Shell', 'Span': '40m', 'Load': 'Complex', 'Nodes': '320 Cast' }
                }
            ]
        },

        'civil_2': {
            badge: 'Civil Engineering — Transport',
            items: [
                {
                    img: 'civil_2.png', pos: 'center center',
                    title: 'Nexus Interchange',
                    desc: 'Complex four-level interchange engineered for 320,000 daily vehicles. It uses smart-asphalt that self-heals by reacting to micro-fissures.',
                    specs: { 'Levels': '4', 'Flow': '320k/day', 'Sensors': '14,000', 'Material': 'Life-Pave' }
                },
                {
                    img: 'pexels-szafran-36349753.jpg', pos: 'center center',
                    title: 'Smart Road Safety Node',
                    desc: 'Integrated pedestrian and vehicle safety system using IoT-linked lighting and automated barrier control for active construction zones.',
                    specs: { 'Response': '<50ms', 'Connectivity': '5G-V2X', 'Safety': 'Tier-1', 'Uptime': '100%' }
                },
                {
                  img: 'beautiful-low-angle-shot-spiky-modern-architecture-urban-city_181624-1543.jpg', pos: 'center center',
                  title: 'Urban Structural Spine',
                  desc: 'A load-bearing structural spine for a multi-use urban district. It supports both elevated logistics pathways and high-density residential blocks.',
                  specs: { 'Capacity': 'Mega-Load', 'Interface': 'Logistics', 'Nodes': 'Modular', 'Material': 'Titanium-Steel' }
                }
            ]
        },

        /* ── IT Solutions (Key: it_front, it_1, it_2, it_3) ─────────────────── */
        'it_front': {
            badge: 'IT Solutions — Featured Showcase',
            items: [
                {
                    img: 'IT1.jpg', pos: 'center center',
                    title: 'IoT & Telecommunications Overview',
                    desc: 'A composite diagram overlaying IoT device icons and connection maps onto a physical server room. This illustrates our integrated approach: linking physical hardware infrastructure with abstract network topology.',
                    specs: { 'Infrastructure': 'Physical + Abstract', 'Nodes': '10k+', 'Topology': 'Mesh Network', 'Visibility': 'End-to-End' }
                },
                {
                    img: 'IT2.jpg', pos: 'center center',
                    title: 'Security Operations Centre (SOC)',
                    desc: 'A fully operational cyber security monitoring room: curved multi-screen walls display real-time threat maps, network traffic dashboards, and incident logs. Our 24/7 SOC analysts monitor over 500,000 active nodes.',
                    specs: { 'Coverage': '24/7/365', 'Nodes Monitored': '500,000+', 'Dashboards': 'Real-Time', 'Response': 'Immediate' }
                },
                {
                    img: 'IT3.jpg', pos: 'center center',
                    title: 'Cyber Defence Team — Government SOC',
                    desc: 'Specialist analysts at a governmental security operations centre, collaborating at workstations running threat intelligence platforms. Personnel are conducting active incident response.',
                    specs: { 'Sector': 'Governmental', 'Operation': 'Incident Response', 'Intelligence': 'Active Threat', 'Security': 'Classified' }
                },
                {
                    img: 'IT4.jpg', pos: 'center center',
                    title: 'Machine Learning Infrastructure Setup',
                    desc: 'Two data centre engineers collaborating on GPU cluster configuration for a machine learning deployment. Rack-mounted server equipment fills the background as the team maps the training pipeline.',
                    specs: { 'Cluster': 'GPU Matrix', 'Deployment': 'Machine Learning', 'Routing': 'Dataset Pipeline', 'Scale': 'High-Density' }
                },
                {
                    img: 'IT5.jpg', pos: 'center center',
                    title: 'Datacenter Ecosystem — Cloud Services',
                    desc: 'Circular icon composition illustrating the full datacenter ecosystem: physical server racks, security layers, cloud connectivity, and managed services.',
                    specs: { 'Ecosystem': 'Converged IT', 'Security': 'Multi-Layered', 'Connectivity': 'Global Cloud', 'Management': 'Managed Services' }
                },
                {
                    img: 'IT6.jpg', pos: 'center center',
                    title: 'Holographic Data Interface — Cyberspace',
                    desc: 'A conceptual visualisation of a holographic data interface projecting network topology, data streams, and analytical dashboards into a shared digital space.',
                    specs: { 'Interface': 'Holographic', 'Projection': 'Network Topology', 'Workspace': 'Digital Space', 'Vision': 'Next-Gen' }
                }
            ]
        },

        'it_1': {
            badge: 'IT Solutions — Compute Hubs',
            items: [
                {
                    img: 'it_hub.png', pos: 'center center',
                    title: 'Hyperscale Data Cluster',
                    desc: '2,400 racks of immersion-cooled servers delivering 50 petaflops of compute for deep-learning architectural simulations.',
                    specs: { 'Throughput': '50 PFLOPS', 'Cooling': 'Liquid', 'PUE': '1.06', 'Uptime': '99.999%' }
                },
                {
                    img: 'IT2.jpg', pos: 'center center',
                    title: 'Security Operations Center',
                    desc: '24/7 monitoring of the global BSD network. Our analysts utilize AI-driven threat hunting to neutralize packets before they reach the core.',
                    specs: { 'Monitoring': '24/7/365', 'Staff': '45 Experts', 'SLA': '99.999%', 'Shielding': 'EMF-Full' }
                },
                {
                    img: 'IT4.jpg', pos: 'center center',
                    title: 'AI Training Lab',
                    desc: 'Dedicated facility for refining our CityOS algorithms. We simulate city-scale crisis responses to optimize emergency routing and resource allocation.',
                    specs: { 'GPU Cluster': 'H100 x 512', 'Models': '10T Params', 'Sim Rate': 'Real-Time', 'Nodes': 'Distributed' }
                }
            ]
        },

        'it_2': {
            badge: 'IT Solutions — Global Connectivity',
            items: [
                {
                    img: 'IT5.jpg', pos: 'center center',
                    title: 'IoT Connectivity Mesh',
                    desc: 'Schematic of our million-node sensor network. It connects every structural sensor and municipal valve into a single, navigable digital twin.',
                    specs: { 'Protocols': 'MQTT, CoAP', 'Security': 'AES-256', 'Latency': 'Sub-1ms', 'Integrity': '99.9%' }
                },
                {
                    img: 'IT6.jpg', pos: 'center center',
                    title: 'Holographic Data Visualization',
                    desc: 'Real-time 3D telemetry display of global infrastructure health. Analysts can "fly through" datasets to identify structural anomalies instantly.',
                    specs: { 'Display': 'Volumetric', 'Data Rate': '4Tb/s', 'Interactive': 'Touchless', 'AR-Ready': 'Yes' }
                },
                {
                    img: 'IT1.jpg', pos: 'center center',
                    title: 'Quantum Fiber Gateway',
                    desc: 'Termination point for our inter-city dark-fiber network. It provides uncompressed 100 Gbit/s low-latency pipelines for mission-critical apps.',
                    specs: { 'Ports': '400G QSFP', 'Latency': '10μs', 'Distance': '200km+', 'Redundancy': 'N+2' }
                }
            ]
        },

        'it_3': {
            badge: 'IT Solutions — Hardware Labs',
            items: [
                {
                    img: 'circuit-board-background-flat-style_52683-15669.jpg', pos: 'center center',
                    title: 'Custom Silicon Design',
                    desc: 'Developing specialized ASICs for building automation. These low-power chips handle encryption and AI-inference at the point of sensing.',
                    specs: { 'Node': '3nm', 'Power': '0.5W', 'OPS': '12 TOPs', 'Security': 'Hardware-Root' }
                },
                {
                    img: 'IT3.jpg', pos: 'center center',
                    title: 'Developer Nexus',
                    desc: 'The engineering heart where BSD software is forged. Our dev teams follow a zero-trust development lifecycle to ensure platform stability.',
                    specs: { 'VCS': 'Git-Nexus', 'DevOps': 'Automated', 'Testing': '100% Coverage', 'Deploy': 'Canary' }
                }
            ]
        },

        /* ── Sanitary Engineering (Key: sanitary_1, sanitary_2, sanitary_3) ─ */
        'sanitary_1': {
            badge: 'Sanitary Engineering — Fluids',
            items: [
                {
                    img: 'sanitary.png', pos: 'center center',
                    title: 'Smart Purification Nexus',
                    desc: '200 km of AI-monitored water mains tracked by 85,000 IoT sensors. Delivering 99.98% contaminant-free water via nano-membrane technology.',
                    specs: { 'Purity': '99.98%', 'Sensors': '85k', 'Length': '200km', 'Tech': 'Nano-Filt' }
                },
                {
                    img: 'sanitary_nexus.png', pos: 'center center',
                    title: 'Precision Hydro-Terminal',
                    desc: 'Modern installation for the Zenith Spire suites. Features include digital flow control and integrated UV-sterilization at the tap.',
                    specs: { 'Style': 'Minimalist', 'Valve': 'Digital', 'Sterilize': 'UV-C', 'Material': 'Brass' }
                }

            ]
        },

        'sanitary_2': {
            badge: 'Sanitary Engineering — Technical Detail',
            items: [
                {
                    img: 'bathroom-sink-faucet-no-humans-mirror-reflection-tiles-indoors_943272-600.jpg', pos: 'center center',
                    title: 'Sensing Faucet Node',
                    desc: 'Close-up of the sensor-driven water delivery node. It tracks usage patterns and temperature to optimize energy consumption.',
                    specs: { 'Check Rate': '10/sec', 'Sensor': 'IR + Temp', 'Power': 'Piezo', 'Data': 'Real-Time' }
                },
                {
                    img: 'classical-background-house-bath-interior_1203-5614.jpg', pos: 'center center',
                    title: 'Heritage Network Upgrade',
                    desc: 'Integrating modern purification and flow sensors into historic residential districts without disturbing the architectural legacy.',
                    specs: { 'Method': 'Trenchless', 'Sensors': 'Acoustic', 'Impact': 'Zero', 'Efficiency': '+25%' }
                },
                {
                  img: 'bathroom-faucet-sink-with-white-swans-figurines_1308175-133795.jpg', pos: 'center center',
                  title: 'Ultra-Luxury Custom Fittings',
                  desc: 'Bespoke hand-crafted fixtures for exclusive penthouse contracts. Every piece is serialized and tracked for lifetime maintenance.',
                  specs: { 'Serial': 'Unique', 'Finish': 'Platinum', 'Warranty': 'Lifetime', 'Flow': 'Laminar' }
                }
            ]
        },

        'sanitary_3': {
            badge: 'Sanitary Engineering — Interior Design',
            items: [
                {
                    img: 'bathroom-interior-design-illustration_1020514-40286.jpg', pos: 'center center',
                    title: 'Bathroom Schematic Layout',
                    desc: 'Illustrated bathroom layout used in the design phase — showing spatial arrangement of fixtures, fall gradients, access clearances, and pipe routing before any works begin on site.',
                    specs: { 'Phase': 'Design', 'Scale': '1:20', 'Standards': 'BS EN 12056', 'Output': 'IFC-Ready' }
                },
                {
                    img: 'bathroom-interior-composition_1284-18453.jpg', pos: 'center center',
                    title: 'Minimalist Vanity — Composition',
                    desc: 'Composed photograph of a minimalist bathroom vanity unit: clean-line cabinetry, integrated basin, and recessed lighting. Service concealment behind refined, bespoke finishes.',
                    specs: { 'Concealment': 'Full', 'Basin': 'Integrated', 'Lighting': 'Recessed LED', 'Finish': 'Matte White' }
                },
                {
                    img: 'bathroom-interior-realistic-design_1284-14400.jpg', pos: 'center center',
                    title: 'Realistic Interior Render',
                    desc: 'High-fidelity photorealistic render of a complete bathroom module. Used for client approval and material verification before procurement and installation.',
                    specs: { 'Render': 'Photorealistic', 'Engine': 'V-Ray', 'Material': 'Verified', 'Appr': 'Client Sign-Off' }
                }
            ]
        },

        /* ── Portfolio (Key: portfolio_...) ─────────────────────── */
        'portfolio_zenith': {
            badge: 'Portfolio — Architecture',
            items: [
                {
                    img: 'axelborg-towers-modern-architecture_181624-37834.jpg', pos: 'center top',
                    title: 'Zenith Spire — Exterior',
                    desc: 'The iconic 285 m spire. A symbol of architectural resilience and tech-forward facade engineering.',
                    specs: { 'Height': '285 m', 'Floors': '62', 'LEED': 'Platinum', 'Year': '2026' }
                },
                {
                    img: 'arch_d3.png', pos: 'center center',
                    title: 'Zenith Spire — Atrium',
                    desc: 'The double-height sky garden on the 30th floor. A sanctuary for residents with perfect air quality.',
                    specs: { 'AQI': '< 5', 'Flora': '600+', 'Fiber Solar': '420', 'Space': '2,400 m²' }
                }
            ]
        },

        'portfolio_aurora': {
            badge: 'Portfolio — Civil Engineering',
            items: [
                {
                    img: 'civil_1.png', pos: 'center center',
                    title: 'Aurora Overpass — Span',
                    desc: '3.2 km of chromatic cable-stayed infrastructure. The lifeline of the coastal metro corridor.',
                    specs: { 'Length': '3.2 km', 'Stay Cables': '648', 'Capacity': '18k Vehicles/hr', 'Status': 'Operational' }
                },
                {
                    img: 'pexels-gary-ashford-613354-5772987.jpg', pos: 'center center',
                    title: 'Marine Piling Ops',
                    desc: 'The underwater challenge: 24 main caisson piers sunk 60m into marine bedrock.',
                    specs: { 'Pier Depth': '60 m', 'Caissons': '24', 'Salt Protec': 'Titanium', 'Life': '300 yr' }
                }
            ]
        },

        'portfolio_quantum': {
            badge: 'Portfolio — IT Solutions',
            items: [
                {
                    img: 'it_hub.png', pos: 'center center',
                    title: 'Quantum Hub Floor',
                    desc: 'Immersion-cooled blade servers providing massive compute for architectural simulation.',
                    specs: { 'Compute': '50 PFLOPS', 'Cooling': 'LN2 Immersion', 'PUE': '1.06', 'Rack Count': '2,400' }
                },
                {
                    img: 'cyber-security-monitoring-room-with-high-tech-equipment_482257-121606.jpg', pos: 'center center',
                    title: 'Global Security Wall',
                    desc: 'The SOC monitoring our global network of 500,000+ active edge nodes.',
                    specs: { 'Monitoring': '24/7/365', 'Nodes': '500,000+', 'Staff': '45 Experts', 'SLA': '99.999%' }
                }
            ]
        },

        'portfolio_nexus': {
            badge: 'Portfolio — Sanitary Engineering',
            items: [
                {
                    img: 'sanitary.png', pos: 'center center',
                    title: 'Nexus Purification Hub',
                    desc: 'The city\'s primary purification node. Delivering WHO Tier-3+ water via 7-stage treatment.',
                    specs: { 'Capacity': '6 GL/day', 'Purity': '99.98%', 'Audit Rate': '340/hr', 'Automation': '100%' }
                }
            ]
        },

        'portfolio_luminous': {
            badge: 'Portfolio — Architecture',
            items: [
                {
                    img: 'arch_d3.png', pos: 'center center',
                    title: 'Luminous Pavilion',
                    desc: 'Smart glass and reactive metallic surfaces for dynamic interior spaces. An adaptive environment that morphs with the time of day.',
                    specs: { 'Control': 'DALI-2', 'Glass': 'Electrochromic', 'Panels': '2,400', 'U-Value': '0.8' }
                }
            ]
        },

        'portfolio_neon': {
          badge: 'Portfolio — Master Planning',
          items: [
              {
                  img: 'axelborg-towers-modern-architecture_181624-37834.jpg', pos: 'center center',
                  title: 'Neon Metropolis — Tower Cluster',
                  desc: 'Dusk render of the six residential towers of Neon Metropolis linked by sky bridges.',
                  specs: { 'Towers': '6', 'Sky Bridges': '30', 'Residents': '3,600', 'Status': 'Planning' }
              },
              {
                img: 'abstract-geometric-shapes-architecture-background-modern-concrete-walls-beams-detail-fragment-shapes-empty-structure-angles-volumes-composition-lines_1033579-189163.jpg', pos: 'center center',
                title: 'Urban Complexity Layer',
                desc: 'Geometric optimization of the podium levels to maximize airflow and natural ventilation.',
                specs: { 'Airflow': '+42%', 'Ventilation': 'Passive', 'Cooling': '-4°C', 'Design': 'AI-Opt' }
              }
          ]
        }
    };

    /* ══════════════════════════════════════════════════════════════
       DOM CONSTRUCTION
       ══════════════════════════════════════════════════════════════ */
    const overlay = document.createElement('div');
    overlay.className = 'deep-gallery';
    overlay.innerHTML = `
        <div class="dg-back-hint">
            <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
            Back
        </div>
        <div class="dg-close">&times;</div>
        <div class="dg-slides-wrap"></div>
        <div class="dg-dots"></div>
        <div class="dg-nav">
            <div class="dg-arrow dg-prev" title="Previous">↑</div>
            <div class="dg-arrow dg-next" title="Next">↓</div>
        </div>
        <div class="dg-thumbs"></div>
        <div class="dg-progress"></div>
    `;
    document.body.appendChild(overlay);

    const slidesWrap  = overlay.querySelector('.dg-slides-wrap');
    const dotsWrap    = overlay.querySelector('.dg-dots');
    const thumbsWrap  = overlay.querySelector('.dg-thumbs');
    const progressBar = overlay.querySelector('.dg-progress');
    const closeBtn    = overlay.querySelector('.dg-close');
    const backBtn     = overlay.querySelector('.dg-back-hint');
    const prevBtn     = overlay.querySelector('.dg-prev');
    const nextBtn     = overlay.querySelector('.dg-next');

    /* ══════════════════════════════════════════════════════════════
       STATE
       ══════════════════════════════════════════════════════════════ */
    let isOpen = false;
    let current = 0;
    let slides = [];
    let isAnimating = false;
    const ANIM_MS = 900;

    let boundWheel, boundKey, boundTouchStart, boundTouchEnd, boundMouse;
    let tsY = null, tsX = null;

    /* ══════════════════════════════════════════════════════════════
       OPEN GALLERY
       ══════════════════════════════════════════════════════════════ */
    window.openDeepGallery = function (key) {
        const data = GALLERY_DATA[key];
        if (!data) {
            console.warn('Deep Gallery: No data for key "' + key + '"');
            return;
        }

        slidesWrap.innerHTML = '';
        dotsWrap.innerHTML   = '';
        thumbsWrap.innerHTML = '';
        current = 0;
        isAnimating = false;

        data.items.forEach((item, i) => {
            // Build slide
            const slide = document.createElement('div');
            slide.className = 'dg-slide' + (i === 0 ? ' active dg-intro' : '');

            let specsHtml = '';
            if (item.specs) {
                specsHtml = '<div class="dg-specs">';
                for (const [k, v] of Object.entries(item.specs)) {
                    specsHtml += `<div class="dg-spec-label">${k}:</div><div class="dg-spec-val">${v}</div>`;
                }
                specsHtml += '</div>';
            }

            slide.innerHTML = `
                <div class="dg-slide-bg" style="background-image:url('${item.img}'); background-position:${item.pos || 'center'}"></div>
                <div class="dg-slide-overlay"></div>
                <div class="dg-slide-info">
                    <div class="dg-counter">Deep Dive — ${i + 1} / ${data.items.length}</div>
                    <span class="dg-badge">${data.badge}</span>
                    <h2>${item.title}</h2>
                    <p>${item.desc}</p>
                    ${specsHtml}
                </div>
            `;
            slidesWrap.appendChild(slide);

            // Dot
            const dot = document.createElement('div');
            dot.className = 'dg-dot' + (i === 0 ? ' active' : '');
            dot.addEventListener('click', () => goTo(i));
            dotsWrap.appendChild(dot);

            // Thumbnail
            const thumb = document.createElement('div');
            thumb.className = 'dg-thumb' + (i === 0 ? ' active' : '');
            thumb.style.backgroundImage = `url('${item.img}')`;
            thumb.style.backgroundPosition = item.pos || 'center';
            thumb.addEventListener('click', () => goTo(i));
            thumbsWrap.appendChild(thumb);
        });

        slides = Array.from(slidesWrap.querySelectorAll('.dg-slide'));
        updateProgress();

        setTimeout(() => { if (slides[0]) slides[0].classList.remove('dg-intro'); }, 1000);

        overlay.classList.add('active');
        isOpen = true;
        bindEvents();
    };

    /* ══════════════════════════════════════════════════════════════
       CLOSE GALLERY
       ══════════════════════════════════════════════════════════════ */
    function closeGallery() {
        overlay.classList.remove('active');
        isOpen = false;
        unbindEvents();
        setTimeout(() => {
            slidesWrap.innerHTML = '';
            dotsWrap.innerHTML   = '';
            thumbsWrap.innerHTML = '';
            slides = [];
        }, 700);
    }

    closeBtn.addEventListener('click', closeGallery);
    backBtn.addEventListener('click', closeGallery);

    /* ══════════════════════════════════════════════════════════════
       NAVIGATION
       ══════════════════════════════════════════════════════════════ */
    function goTo(idx, forward) {
        if (isAnimating || idx === current || idx < 0 || idx >= slides.length) return;
        isAnimating = true;

        if (forward === undefined) forward = idx > current;

        const prev       = slides[current];
        const next       = slides[idx];
        const enterClass = forward ? 'dg-enter-fwd' : 'dg-enter-bwd';
        const leaveClass = forward ? 'dg-leave-fwd' : 'dg-leave-bwd';

        prev.classList.add(leaveClass);
        next.classList.add('active', enterClass);

        current = idx;
        updateDots();
        updateThumbs();
        updateProgress();

        setTimeout(() => {
            prev.classList.remove('active', leaveClass);
            next.classList.remove(enterClass);
            isAnimating = false;
        }, ANIM_MS);
    }

    function goNext() { if (slides.length > 1) goTo((current + 1) % slides.length, true); }
    function goPrev() { if (slides.length > 1) goTo((current - 1 + slides.length) % slides.length, false); }

    prevBtn.addEventListener('click', goPrev);
    nextBtn.addEventListener('click', goNext);

    /* ══════════════════════════════════════════════════════════════
       UI UPDATES
       ══════════════════════════════════════════════════════════════ */
    function updateDots()   { Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle('active', i === current)); }
    function updateThumbs() { Array.from(thumbsWrap.children).forEach((t, i) => t.classList.toggle('active', i === current)); }
    function updateProgress() {
        const pct = slides.length > 1 ? (current / (slides.length - 1)) * 100 : 100;
        progressBar.style.width = pct + '%';
    }

    /* ══════════════════════════════════════════════════════════════
       EVENT BINDING / UNBINDING
       ══════════════════════════════════════════════════════════════ */
    function bindEvents() {
        let wheelLock = false;
        boundWheel = (e) => {
            if (!isOpen || wheelLock) return;
            e.preventDefault();
            e.stopPropagation();
            wheelLock = true;
            if (e.deltaY > 0) goNext(); else goPrev();
            setTimeout(() => { wheelLock = false; }, ANIM_MS + 200);
        };
        window.addEventListener('wheel', boundWheel, { passive: false, capture: true });

        boundKey = (e) => {
            if (!isOpen) return;
            if (e.key === 'Escape') { closeGallery(); return; }
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); goNext(); }
            if (e.key === 'ArrowUp'   || e.key === 'ArrowLeft')                   { e.preventDefault(); goPrev(); }
        };
        window.addEventListener('keydown', boundKey, { capture: true });

        boundTouchStart = (e) => { if (!isOpen) return; tsY = e.touches[0].clientY; tsX = e.touches[0].clientX; };
        boundTouchEnd   = (e) => {
            if (!isOpen || tsY === null) return;
            const dy = tsY - e.changedTouches[0].clientY;
            const dx = tsX - e.changedTouches[0].clientX;
            if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 40) { dy > 0 ? goNext() : goPrev(); }
            tsY = tsX = null;
        };
        window.addEventListener('touchstart', boundTouchStart, { passive: true, capture: true });
        window.addEventListener('touchend',   boundTouchEnd,   { passive: true, capture: true });

        boundMouse = (e) => {
            if (!isOpen || !slides[current]) return;
            const bg = slides[current].querySelector('.dg-slide-bg');
            if (!bg) return;
            const mx = (e.clientX / window.innerWidth  - 0.5) * 14;
            const my = (e.clientY / window.innerHeight - 0.5) * 10;
            bg.style.transform = `translate(${-mx}px, ${-my}px)`;
        };
        window.addEventListener('mousemove', boundMouse);
    }

    function unbindEvents() {
        if (boundWheel)      window.removeEventListener('wheel',      boundWheel,      { passive: false, capture: true });
        if (boundKey)        window.removeEventListener('keydown',    boundKey,        { capture: true });
        if (boundTouchStart) window.removeEventListener('touchstart', boundTouchStart, { passive: true, capture: true });
        if (boundTouchEnd)   window.removeEventListener('touchend',   boundTouchEnd,   { passive: true, capture: true });
        if (boundMouse)      window.removeEventListener('mousemove',  boundMouse);
    }

})();
