const ColorPicker = ({ colors, selectedColor, onColorSelect }) => {
  return (
    <div className="flex gap-3">
      {colors.map((color) => (
        <button
          key={color.name}
          onClick={() => onColorSelect(color)}
          className={`w-10 h-10 rounded-full border-2 transition-all ${
            selectedColor?.name === color.name
              ? 'border-black scale-110'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          style={{ backgroundColor: color.hex }}
          title={color.name}
        />
      ))}
    </div>
  );
};

export default ColorPicker;