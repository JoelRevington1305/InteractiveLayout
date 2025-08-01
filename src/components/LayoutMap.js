import { useEffect, useRef } from "react";
import PlotSVG from "../assets/Plottings2.svg";

export default function LayoutMap({ sizeRange, priceRange, statusFilter, onPlotSelected }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const plots = svgRef.current.querySelectorAll(
      "#Plottings2_svg__layer2 path"
    );
    console.log("Found plots:", plots.length);

    const statuses = ["available", "booked", "occupied"];

    plots.forEach((plot, idx) => {
      const plotName = `Plot-${idx + 1}`;
      const status = statuses[idx % 3];

      // Assign ID and dataset
      plot.setAttribute("id", plotName);
      plot.dataset.status = status;
      plot.dataset.size = 1000 + idx * 50;
      plot.dataset.price = 50 + idx * 5;

      // Color based on status
      const color =
        status === "available"
          ? "oklch(87.1% 0.15 154.449)"
          : status === "booked"
          ? "oklch(83.7% 0.128 66.29)"
          : "oklch(70.4% 0.191 22.216)";
      console.log(color);

      plot.style.fill = color;
      plot.style.fillOpacity = "1";
      plot.style.mixBlendMode = "normal"; // If needed
      plot.setAttribute("stroke", "black");
      plot.setAttribute("stroke-width", "1");

      // Hover highlight
      plot.addEventListener("mouseover", () => {
        plot.setAttribute("stroke", "red");
        plot.setAttribute("stroke-width", "3");
        plot.style.cursor = "pointer";
      });

      plot.addEventListener("mouseout", () => {
        plot.setAttribute("stroke", "black");
        plot.setAttribute("stroke-width", "1");
      });

      // Click alert
      plot.addEventListener("click", () => {
        onPlotSelected?.({
          name: plotName,
          status,
          size: plot.dataset.size,
          price: plot.dataset.price,
        });
      });

      // Compute plot center
      const bbox = plot.getBBox();
      const centerX = bbox.x + bbox.width / 2;
      const centerY = bbox.y + bbox.height / 2;

      // Create <text> inside SVG
      const text = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text"
      );
      text.setAttribute("x", centerX);
      text.setAttribute("y", centerY);
      text.setAttribute("fill", "white");
      text.setAttribute("font-size", "12");
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "middle");
      text.style.pointerEvents = "none"; // text won't block clicks
      text.textContent = plotName;

      // Append text to same SVG, preferably after plots to stay on top
      // svgRef.current.appendChild(text);
      svgRef.current.querySelector("#Plottings2_svg__layer2").appendChild(text);
      console.log(plot);
    });
  }, [onPlotSelected]);

  // 🔹 React to filters dynamically
  useEffect(() => {
    if (!svgRef.current) return;
    const plots = svgRef.current.querySelectorAll(
      "#Plottings2_svg__layer2 path"
    );

    plots.forEach((plot) => {
      const size = parseInt(plot.dataset.size);
      const price = parseInt(plot.dataset.price);
      const status = plot.dataset.status;

      const matchesSize = size >= sizeRange[0] && size <= sizeRange[1];
      const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
      const matchesStatus = statusFilter === "all" || status === statusFilter;

      // Show/hide based on all filters
      plot.style.display =
        matchesSize && matchesPrice && matchesStatus ? "inline" : "none";
    });
  }, [sizeRange, priceRange, statusFilter]);

  return (
    <div className="flex justify-center items-center p-6 w-full">
      {/* Attach the ref to the SVG */}
      <PlotSVG ref={svgRef} className="w-full h-screen border" />
    </div>
  );
}
