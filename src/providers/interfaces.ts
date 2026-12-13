export interface MediaItemDTO{id:string;title:string;type:string;posterUrl?:string;year?:number|null;description?:string;source:string;provider?:string}
export interface MediaDetailsDTO extends MediaItemDTO{genres:string[];cast:string[];trailerYoutubeId?:string;episodes?:{season:number;number:number;title:string}[]}
export interface PlaybackSourceDTO{label:string;url:string;kind:'mp4'|'hls'|'youtube';subtitleUrl?:string;authorizedNote?:string}
export interface MediaProvider{
 id:string; name:string; language?:string;
 init():Promise<void>;
 search(query:string):Promise<MediaItemDTO[]>;
 discover(kind:string):Promise<MediaItemDTO[]>;
 getDetails(id:string):Promise<MediaDetailsDTO|null>;
 getEpisodes(id:string):Promise<{season:number;number:number;title:string}[]>;
 getSources(id:string):Promise<PlaybackSourceDTO[]>;
 health():Promise<{ok:boolean;detail:string}>;
}
