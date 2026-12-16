[out:json][timeout:120];
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$"](38.964,-76.968,39.015,-76.918);
  way["railway"~"^(rail|subway|light_rail)$"](38.964,-76.968,39.015,-76.918);
);
out geom;
