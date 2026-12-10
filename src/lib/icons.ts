/*
 * Travel line icons from Lucide (https://lucide.dev), via @lucide/svelte.
 * ISC License, Copyright (c) Lucide Icons and Contributors; some icons derive from
 * Feather (MIT, Copyright (c) Cole Bemis). Full text: node_modules/@lucide/svelte/LICENSE.
 * Deep imports keep only these icons in the bundle; nothing is fetched at runtime.
 */
import type { Component } from 'svelte';
import Backpack from '@lucide/svelte/icons/backpack';
import Baby from '@lucide/svelte/icons/baby';
import BedDouble from '@lucide/svelte/icons/bed-double';
import Bike from '@lucide/svelte/icons/bike';
import Binoculars from '@lucide/svelte/icons/binoculars';
import Bus from '@lucide/svelte/icons/bus';
import CableCar from '@lucide/svelte/icons/cable-car';
import CalendarDays from '@lucide/svelte/icons/calendar-days';
import Camera from '@lucide/svelte/icons/camera';
import Car from '@lucide/svelte/icons/car';
import CarTaxiFront from '@lucide/svelte/icons/car-taxi-front';
import Castle from '@lucide/svelte/icons/castle';
import Coffee from '@lucide/svelte/icons/coffee';
import Drama from '@lucide/svelte/icons/drama';
import FerrisWheel from '@lucide/svelte/icons/ferris-wheel';
import Fish from '@lucide/svelte/icons/fish';
import Gift from '@lucide/svelte/icons/gift';
import Globe from '@lucide/svelte/icons/globe';
import Heart from '@lucide/svelte/icons/heart';
import Hotel from '@lucide/svelte/icons/hotel';
import IdCard from '@lucide/svelte/icons/id-card';
import Landmark from '@lucide/svelte/icons/landmark';
import Luggage from '@lucide/svelte/icons/luggage';
import MapPin from '@lucide/svelte/icons/map-pin';
import Mountain from '@lucide/svelte/icons/mountain';
import MountainSnow from '@lucide/svelte/icons/mountain-snow';
import Music from '@lucide/svelte/icons/music';
import PawPrint from '@lucide/svelte/icons/paw-print';
import Plane from '@lucide/svelte/icons/plane';
import Sailboat from '@lucide/svelte/icons/sailboat';
import Ship from '@lucide/svelte/icons/ship';
import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
import Snowflake from '@lucide/svelte/icons/snowflake';
import Star from '@lucide/svelte/icons/star';
import Sun from '@lucide/svelte/icons/sun';
import Tent from '@lucide/svelte/icons/tent';
import Ticket from '@lucide/svelte/icons/ticket';
import TrainFront from '@lucide/svelte/icons/train-front';
import TramFront from '@lucide/svelte/icons/tram-front';
import TreePalm from '@lucide/svelte/icons/tree-palm';
import Trophy from '@lucide/svelte/icons/trophy';
import Umbrella from '@lucide/svelte/icons/umbrella';
import Utensils from '@lucide/svelte/icons/utensils';
import Waves from '@lucide/svelte/icons/waves';
import type { IconKey } from './providers';

export const ICONS: Record<IconKey, Component<any>> = {
  ticket: Ticket, plane: Plane, train: TrainFront, tram: TramFront, bus: Bus, ship: Ship,
  sailboat: Sailboat, car: Car, taxi: CarTaxiFront, bike: Bike, 'cable-car': CableCar,
  hotel: Hotel, bed: BedDouble, tent: Tent, mountain: Mountain, ski: MountainSnow,
  beach: Umbrella, palm: TreePalm, waves: Waves, 'theme-park': FerrisWheel,
  museum: Landmark, castle: Castle, camera: Camera, binoculars: Binoculars, food: Utensils,
  coffee: Coffee, music: Music, theatre: Drama, stadium: Trophy, 'map-pin': MapPin,
  globe: Globe, luggage: Luggage, backpack: Backpack, passport: IdCard, calendar: CalendarDays,
  star: Star, heart: Heart, gift: Gift, shopping: ShoppingBag, sun: Sun, snowflake: Snowflake,
  aquarium: Fish, zoo: PawPrint, kids: Baby,
};
