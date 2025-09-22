import { Type } from "typescript";

export interface IProject {
  name: string;
  description: string;
  date: Date;
  projectId: string;
}

export interface IProjectDocument
  extends IProject,
    Document {}

export interface IRegion {
  name: string;
}

export interface IRegionDocument
  extends IRegion,
    Document {}

export interface IFacility {
  name: string;
}

export interface IFacilityDocument
  extends IFacility,
    Document {}

export interface ILocation {
  name: string;
}

export interface ILocationDocument
  extends ILocation,
    Document {}

export interface ICategory {
  name: string;
}

export interface ICategoryDocument
  extends ICategory,
    Document {}
