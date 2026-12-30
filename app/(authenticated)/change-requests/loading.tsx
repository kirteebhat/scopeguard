import React from "react";
import { ListSkeleton } from "@/components/workspace/ListSkeleton";

export default function ChangeRequestsLoading() {
  return <ListSkeleton label="Loading change requests" />;
}
