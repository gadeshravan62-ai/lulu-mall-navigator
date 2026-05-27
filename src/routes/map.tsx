import { createFileRoute } from "@tanstack/react-router";
import { MallMap } from "@/components/MallMap";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Directory & Route — LuLu Mall" },
      { name: "description", content: "Browse the LuLu Mall directory and plan your indoor route across floors." },
    ],
  }),
  component: () => <MallMap />,
});
