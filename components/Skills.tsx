import Wake from "./Wake";

export default function Skills() {
  return (
    <section
      id="skills"
      className="flex min-h-svh flex-col justify-center py-32"
    >
      <div className="shell">
        <h2 className="h2">Skills</h2>
        <p className="mt-3 max-w-2xl text-muted">
          The tools I use to train models, ship them and test what I have
          shipped.
        </p>
      </div>
      {/* full width: the wake crosses the whole screen */}
      <Wake />
    </section>
  );
}
