# app/models/vision_ocr.rb
class VisionOcr
  def self.detect_text(record)
    return nil unless record.image.attached?

    file = Tempfile.new
    file.binmode
    file.write(record.image.download)
    file.rewind

    image_annotator = Google::Cloud::Vision.image_annotator

    response = image_annotator.text_detection(
      image: file.path,
      image_context: { language_hints: %w[ja] }
    )

    first = response.responses.first

    return nil if first.error&.message.present?

    first.text_annotations.first&.description.to_s.strip
  ensure
    file.close!
  end
end
