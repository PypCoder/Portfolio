import Patches from "./Patches";
import Voyage from "./Voyage";

export default function Experience() {
  return (
    <section id="experience" className="shell py-32">
      <h2 className="h2">Experience</h2>
      <p className="mt-3 max-w-2xl text-muted">
        Where I have studied and worked so far, from the classroom to two
        internships.
      </p>
      <Voyage />
      <Patches />
    </section>
  );
}
