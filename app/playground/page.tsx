import type { Metadata } from "next";
import Deck from "@/components/Deck";
import { profile } from "@/lib/content";

export const metadata: Metadata = {
  title: `Playground | ${profile.name}`,
  description: "Try a digit recogniser and race a Q-learning agent.",
};

export default function PlaygroundPage() {
  return <Deck />;
}
