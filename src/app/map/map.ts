import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import maplibregl from 'maplibre-gl';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { GeoJsonLayer } from '@deck.gl/layers';
import { LayerToggleBarComponent } from '../layer-toggle-bar/layer-toggle-bar';
import { PopupOnMapComponent } from '../popup-on-map/popup-on-map';
import { ImportItineraireComponent  } from '../import-itineraire/import-itineraire';


@Component({
  selector: 'app-map',
  standalone: true,
  imports: [LayerToggleBarComponent, PopupOnMapComponent, CommonModule, ImportItineraireComponent ],
  templateUrl: './map.html',
  styleUrl: './map.scss'
})
export class MapComponent implements AfterViewInit {
  layerVisibility = {
    epci: true,
    communes: true,
    itineraires: true,
    arrets: true,
  };

  // gerer les imports dynamique
  importedNumLi: Set<string> = new Set();
  get importedNumLiList(): string[] {
    return Array.from(this.importedNumLi);
  }


  popup: { lng: number; lat: number; title: string; content1: string; content2: string  | null} | null = null;
  popupPixel: { x: number; y: number } | null = null;
  highlightedId: string | null = null;
  hoveredArretId: string | null = null;
  highlightedArretId: string | null = null;
  hoveredItineraireId: string | null = null;
  highlightedItineraireId: string | null = null;

  selectionList: { selectx: number; selecty: number; features: any[] } | null = null;
  
  map!: maplibregl.Map;
  deckOverlay!: MapboxOverlay;
  data: any = {};

  async ngAfterViewInit() {
    this.map = new maplibregl.Map({
      container: 'mapContainer',
      style: 'https://api.maptiler.com/maps/streets/style.json?key=yTJcG0moCgAfQvZZUCir',
      center: [2.5, 50.5],
      zoom: 10,
    });

    const [epci, communes, itineraires, arrets] = await Promise.all([
      fetch('/data/epci.geojson').then(r => r.json()),
      fetch('/data/communes.geojson').then(r => r.json()),
      fetch('/data/itineraires.geojson').then(r => r.json()),
      fetch('/data/arrets.geojson').then(r => r.json()),
    ]);

    this.data = { epci, communes, itineraires, arrets };

    this.deckOverlay = new MapboxOverlay({
      layers: this.getLayers()
    });

    this.map.on('load', () => {
      this.map.addControl(this.deckOverlay);
    });

    this.map.on('move', () => {
      if (this.popup) {
        const pixel = this.map.project([this.popup.lng, this.popup.lat]);
        this.popupPixel = { x: pixel.x, y: pixel.y };
      }
    });

    this.map.on('click', (e) => {
      const target = e.originalEvent.target as HTMLElement;
      const isClickInPopup = target.closest('.popup-on-map');
      const isClickInList = target.closest('.entity-selector');
      if (!isClickInPopup && !isClickInList) {
        this.popup = null;
        this.popupPixel = null;
        this.highlightedId = null;
        this.highlightedArretId = null;
        this.highlightedItineraireId = null;
        this.hoveredItineraireId=null;
        this.selectionList = null; // 👈 AJOUT ICI
        this.deckOverlay.setProps({ layers: this.getLayers() });
      }
    });
  }

  toggleLayer(layerId: string) {
    if (!Object.hasOwn(this.layerVisibility, layerId)) return;
    this.layerVisibility[layerId as keyof typeof this.layerVisibility] =
      !this.layerVisibility[layerId as keyof typeof this.layerVisibility];
    this.deckOverlay.setProps({ layers: this.getLayers() });
  }

  getLayers() {
    const layers = [];

    if (this.layerVisibility.epci) {
      layers.push(new GeoJsonLayer({
        id: 'epci',
        data: this.data.epci,
        filled: true,
        getFillColor: d =>
          d.properties.id === this.highlightedId
            ? [255, 0, 0, 200]
            : [230, 230, 250, 100],
        updateTriggers: {
          getFillColor: this.highlightedId  // <= clé ! permet de déclencher un update
        },
        stroked: false,
        pickable: true,
        onClick: info => {
          if (info.object && info.coordinate) {
            const [lng, lat] = info.coordinate;
            this.popup = {
              lng,
              lat,
              title: 'EPCI',
              content1: info.object.properties.nom || 'Nom inconnu',
              content2: null 
            };

            const pixel = this.map.project([lng, lat]);
            this.popupPixel = { x: pixel.x, y: pixel.y };
            this.highlightedId  = info.object.properties.id;
            this.deckOverlay.setProps({ layers: this.getLayers() });            
          }
        }
      }));
    }
    if (this.layerVisibility.communes) {
      layers.push(new GeoJsonLayer({
        id: 'communes',
        data: this.data.communes,
        filled: true,
        getFillColor: [173, 216, 230, 100],
        getLineColor: [0, 0, 0, 100],
        lineWidthMinPixels: 1,
        pickable: true
      }));
    }

    if (this.layerVisibility.itineraires) {
      layers.push(new GeoJsonLayer({
        id: 'itineraires',
        lineWidthUnits: 'pixels',
        data: {
          ...this.data.itineraires,
          features: this.data.itineraires.features.filter(
            (f: any) => f.properties.id !== this.highlightedItineraireId
          )
        },
        getLineColor: d => {
          if (d.properties.id === this.hoveredItineraireId) return [255, 0, 0]; // rouge
          return [255, 69, 0];
        },
        getLineWidth: d => {
          if (d.properties.id === this.hoveredItineraireId) return 6;
          return 2;
        },
        pickable: true,
        updateTriggers: {
          getLineColor: [this.hoveredItineraireId],
          getLineWidth: [this.hoveredItineraireId]
        },
        onHover: info => {
          const canvas = this.map.getCanvas();
          this.hoveredItineraireId = info.object?.properties.id ?? null;
          canvas.style.cursor = this.hoveredItineraireId ? 'pointer' : '';
          this.deckOverlay.setProps({ layers: this.getLayers() });
        },
        onClick: info => {
          if (info.coordinate) {
            const [lng, lat] = info.coordinate;
            const point = this.map.project([lng, lat]); 
            const picked = (this.deckOverlay as any)._deck?.pickMultipleObjects({
              x: point.x,
              y: point.y,
              radius: 3,
              layerIds: ['itineraires']
            });

            if (!picked || picked.length === 0) return;

            if (picked.length === 1) {
              this.handleItineraireClick(picked[0]);
            } else {
              console.log(point,point)
              this.selectionList = {
                selectx: point.x,
                selecty: point.y,
                features: picked
              };
            }
          }
        }
      }));
      // Couche au-dessus : juste l'itineraire sélectionné
      if (this.highlightedItineraireId) {
        layers.push(new GeoJsonLayer({
          id: 'itineraire-highlighted',
          data: {
            type: 'FeatureCollection',
            features: this.data.itineraires.features.filter(
              (f: any) => f.properties.id === this.highlightedItineraireId
            )
          },
          getLineColor: [0, 0, 255],
          getLineWidth: 6,
          lineWidthUnits: 'pixels',
          pickable: false // pas cliquable, c'est décoratif
        }));
      }
    }

    if (this.layerVisibility.arrets) {
      // Couche principale : tous les arrêts sauf celui sélectionné
      layers.push(new GeoJsonLayer({
        id: 'arrets-main',
        data: {
          ...this.data.arrets,
          features: this.data.arrets.features.filter(
            (f: any) => f.properties.id !== this.highlightedArretId
          )
        },
        pointRadiusMinPixels: 5,
        getPointRadius: 2,
        getFillColor: d => {
          if (d.properties.id === this.hoveredArretId) return [255, 165, 0]; // orange
          return [200, 200, 200]; // bleu
        },
        pickable: true,
        updateTriggers: {
          getFillColor: [this.hoveredArretId]
        },
        onHover: info => {
          const canvas = this.map.getCanvas();
          this.hoveredArretId = info.object?.properties.id ?? null;
          canvas.style.cursor = this.hoveredArretId ? 'pointer' : '';
          this.deckOverlay.setProps({ layers: this.getLayers() });
        },
        onClick: info => {
          if (info.object && info.coordinate) {
            let lng: number, lat: number;
            // si entité est un point --> coorodnnées du points / sinon --> coordonnées du clic
            if (info.object.geometry && info.object.geometry.type === 'Point') {
              [lng, lat] = info.object.geometry.coordinates;
            } else {
              [lng, lat] = info.coordinate;
            };

            this.popup = {
              lng,
              lat,
              title: 'Arrêt',
              content1: `${info.object.properties.code_arret} - ${info.object.properties.nom_court}` || 'Nom inconnu',
              content2: `Détails : `
            };
            
            const pixel = this.map.project([lng, lat]);
            this.popupPixel = { x: pixel.x, y: pixel.y };
            this.highlightedArretId = info.object.properties.id;
            this.deckOverlay.setProps({ layers: this.getLayers() });
            console.log('e')
            console.log([lng, lat])
            console.log(this.popupPixel)
          }
        }
      }));

      // Couche au-dessus : juste l'arrêt sélectionné
      if (this.highlightedArretId) {
        layers.push(new GeoJsonLayer({
          id: 'arret-highlighted',
          data: {
            type: 'FeatureCollection',
            features: this.data.arrets.features.filter(
              (f: any) => f.properties.id === this.highlightedArretId
            )
          },
          pointRadiusMinPixels: 10,
          getPointRadius: 10,
          getFillColor: [255, 0, 0],
          pickable: false // pas cliquable, c'est décoratif
        }));
      }
    }


    for (const li of this.importedNumLi) {
      const layer = new GeoJsonLayer({
        id: `itineraire-${li}`,
        data: {
          type: 'FeatureCollection',
          features: this.data.itineraires.features.filter(
            (f: any) => f.properties.num_li === li
          )
        },
        getLineColor: [0, 128, 255],
        getLineWidth: 4,
        lineWidthUnits: 'pixels',
        pickable: false
      });
      layers.push(layer);
    }

    return layers;
  }
  closePopup() {
    console.log(this.popup);
    this.popup = null;
    this.popupPixel = null;
    this.highlightedId = null;
    this.highlightedArretId = null; // reset aussi
    this.hoveredItineraireId=null;
    this.highlightedItineraireId=null;
    this.deckOverlay.setProps({ layers: this.getLayers() });
  }

  handleItineraireClick(feature: any) {
    const [lng, lat] = feature.coordinate;
    this.popup = {
      lng,
      lat,
      title: 'Itinéraire',
      content1: feature.object.properties.num_it || 'Nom inconnu',
      content2: null
    };
    this.popupPixel = this.map.project([lng, lat]);
    this.highlightedItineraireId = feature.object.properties.id;
    this.selectionList = null;
    this.deckOverlay.setProps({ layers: this.getLayers() });
  }
  hoverItineraireFromList(featureId: string | null) {
    this.hoveredItineraireId = featureId;
    this.deckOverlay.setProps({ layers: this.getLayers() });
  }

  handleImportLayer(num_li: string) {
    if (this.importedNumLi.has(num_li)) return;

    this.importedNumLi.add(num_li);

    // Trouver les entités correspondantes
    const features = this.data.itineraires.features.filter(
      (f: any) => f.properties.num_li === num_li
    );

    if (features.length > 0) {
      const coordinates = features.flatMap((f: any) => {
        const geom = f.geometry;
        if (geom.type === 'LineString') return geom.coordinates;
        if (geom.type === 'MultiLineString') return geom.coordinates.flat();
        return [];
      });

      if (coordinates.length > 0) {
        const lons = coordinates.map((c: number[]) => c[0]);
        const lats = coordinates.map((c: number[]) => c[1]);

        const minLng = Math.min(...lons);
        const maxLng = Math.max(...lons);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);

        this.map.fitBounds([[minLng, minLat], [maxLng, maxLat]], {
          padding: 80,
          duration: 800
        });
      }
    }

    this.deckOverlay.setProps({ layers: this.getLayers() });
  }

  handleRemoveLayer(num_li: string) {
    this.importedNumLi.delete(num_li);
    this.deckOverlay.setProps({ layers: this.getLayers() });
  }
}

